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
            !tokenData.access_token ||
            typeof tokenData.refresh_token !== "string" ||
            !tokenData.refresh_token ||
            typeof tokenData.expires_in !== "number" ||
            !Number.isFinite(tokenData.expires_in) ||
            tokenData.expires_in <= 0
          ) {
            return null;
          }

          const accessTokenExpires = Date.now() + tokenData.expires_in * 1000;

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
            refreshToken: tokenData.refresh_token,
            accessTokenExpires,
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
    maxAge: 60 * 60, // 1 hour
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      // Save tokens on initial login
      if (user) {
        const authenticatedUser = user as typeof user & {
          accessToken: string;
          refreshToken: string;
          accessTokenExpires: number;
        };

        token.accessToken = authenticatedUser.accessToken;
        token.refreshToken = authenticatedUser.refreshToken;
        token.accessTokenExpires = authenticatedUser.accessTokenExpires;

        delete token.error;

        return token;
      }

      // Keep using the current access token if it is still valid.
      // Refresh a little early to reduce expiration races.
      const expiresAt = token.accessTokenExpires;

      if (typeof expiresAt === "number" && Date.now() < expiresAt - 30_000) {
        return token;
      }

      const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

      if (!backendUrl || typeof token.refreshToken !== "string") {
        token.error = "RefreshAccessTokenError";
        return token;
      }

      try {
        const response = await fetch(`${backendUrl}/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refresh_token: token.refreshToken,
          }),
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Refresh request failed");
        }

        const refreshed = await response.json();

        if (
          typeof refreshed.access_token !== "string" ||
          !refreshed.access_token ||
          typeof refreshed.expires_in !== "number" ||
          !Number.isFinite(refreshed.expires_in) ||
          refreshed.expires_in <= 0
        ) {
          throw new Error("Invalid refresh response");
        }

        token.accessToken = refreshed.access_token;
        token.accessTokenExpires = Date.now() + refreshed.expires_in * 1000;

        delete token.error;

        return token;
      } catch (error) {
        console.error("Access token refresh failed:", error);

        token.error = "RefreshAccessTokenError";

        return token;
      }
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;

      session.accessTokenExpires = token.accessTokenExpires as
        | number
        | undefined;

      session.error = token.error as string | undefined;

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};
