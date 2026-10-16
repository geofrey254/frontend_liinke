import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { SignInFormSchema } from "@/lib/signin-schema";

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const parsed = SignInFormSchema.safeParse(credentials);

        if (!parsed.success) {
          console.error("Invalid sign-in form data");
          return null;
        }

        const backendUrl = process.env.BACKEND_API_URL?.replace(/\/$/, "");

        if (!backendUrl) {
          throw new Error("BACKEND_API_URL is not configured");
        }

        try {
          // Step 1: Authenticate with FastAPI
          const loginResponse = await fetch(`${backendUrl}/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(parsed.data),
            cache: "no-store",
          });

          if (!loginResponse.ok) {
            console.error("Backend login failed:", loginResponse.status);
            return null;
          }

          const tokenData = await loginResponse.json();

          if (
            typeof tokenData.access_token !== "string" ||
            !tokenData.access_token
          ) {
            console.error("Login response did not contain an access token");
            return null;
          }

          // Step 2: Retrieve the authenticated user's profile
          const profileResponse = await fetch(`${backendUrl}/users/me`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${tokenData.access_token}`,
            },
            cache: "no-store",
          });

          if (!profileResponse.ok) {
            console.error(
              "Failed to retrieve user profile:",
              profileResponse.status,
            );
            return null;
          }

          const profile = await profileResponse.json();

          console.log("Profile retrieved:", {
            id: profile.id,
            email: profile.email,
          });

          // Step 3: Return the user NextAuth requires
          if (profile.id == null) {
            console.error("User profile is missing an ID");
            return null;
          }

          return {
            id: String(profile.id),
            name: profile.full_name ?? profile.name ?? null,
            email: profile.email ?? null,
            accessToken: tokenData.access_token,
          };
        } catch (error) {
          console.error("Authentication request failed:", error);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};
