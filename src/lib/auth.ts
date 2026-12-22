import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const login = credentials.email.trim();

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ email: login }, { username: login.toLowerCase() }],
          },
        });

        if (!user || !user.password) {
          throw new Error("Invalid credentials");
        }

        const isCorrectPassword = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isCorrectPassword) {
          throw new Error("Invalid credentials");
        }

        // Do NOT put large base64 images into the JWT/cookie
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          verified: user.verified,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.verified = (user as any).verified;
        token.name = user.name;
      }

      // After profile edit, refresh name/username/verified from DB
      // (images are loaded in the session callback — never stored in JWT)
      if (trigger === "update" && token.id) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: {
              name: true,
              username: true,
              verified: true,
            },
          });
          if (dbUser) {
            token.name = dbUser.name;
            token.username = dbUser.username;
            token.verified = dbUser.verified;
          }
        } catch {
          // ignore
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as any).id = token.id;
        (session.user as any).username = token.username;
        (session.user as any).verified = token.verified;
        session.user.name = (token.name as string) || session.user.name;

        // Always load image from DB so uploads persist (JWT is too small for base64)
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { image: true, name: true, username: true, verified: true },
          });
          if (dbUser) {
            session.user.image = dbUser.image;
            session.user.name = dbUser.name || session.user.name;
            (session.user as any).username = dbUser.username;
            (session.user as any).verified = dbUser.verified;
          }
        } catch {
          // keep token values
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret:
    process.env.NEXTAUTH_SECRET ||
    process.env.SATURN_NEON_AUTH_SECRET ||
    "saturn-dev-secret-change-me-in-production-2026",
};
