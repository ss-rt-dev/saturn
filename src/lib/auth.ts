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

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          verified: user.verified,
          premium: user.premium,
          isAdmin: user.isAdmin,
          image: user.image
            ? `/api/avatar/${user.username}?t=${user.updatedAt.getTime()}`
            : null,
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
        token.premium = (user as any).premium;
        token.isAdmin = (user as any).isAdmin;
        token.name = user.name;
        token.picture = user.image;
      }

      if (trigger === "update" && token.id) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: {
              name: true,
              username: true,
              verified: true,
              premium: true,
              isAdmin: true,
              image: true,
              updatedAt: true,
            },
          });
          if (dbUser) {
            token.name = dbUser.name;
            token.username = dbUser.username;
            token.verified = dbUser.verified;
            token.premium = dbUser.premium;
            token.isAdmin = dbUser.isAdmin;
            token.picture = dbUser.image
              ? `/api/avatar/${dbUser.username}?t=${dbUser.updatedAt.getTime()}`
              : null;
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
        (session.user as any).premium = token.premium;
        (session.user as any).isAdmin = token.isAdmin;
        session.user.name = (token.name as string) || session.user.name;
        session.user.image = (token.picture as string) || null;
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
