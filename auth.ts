import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { SignInFormSchema } from "@/lib/schemas/signin-schema";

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
          return null;
        }

        const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

        if (!backendUrl) {
          throw new Error("BACKEND_API_URL is not configured");
        }

        try {
          // 1. Authenticate with FastAPI
          const loginResponse = await fetch(`${backendUrl}/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(parsed.data),
            cache: "no-store",
          });

          if (!loginResponse.ok) {
            return null;
          }

          const tokenData = await loginResponse.json();

          if (
            typeof tokenData.access_token !== "string" ||
            !tokenData.access_token
          ) {
            return null;
          }

          // 2. Fetch the authenticated user's profile
          const profileResponse = await fetch(`${backendUrl}/users/me`, {
            headers: {
              Authorization: `Bearer ${tokenData.access_token}`,
            },
            cache: "no-store",
          });

          if (!profileResponse.ok) {
            return null;
          }

          const profile = await profileResponse.json();

          if (profile.id == null) {
            return null;
          }

          // 3. Return the user and FastAPI access token to NextAuth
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

  pages: {
    signIn: "/login",
  },

  callbacks: {
    // Persist the FastAPI access token inside NextAuth's JWT
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (
          user as typeof user & { accessToken: string }
        ).accessToken;
      }

      return token;
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};
