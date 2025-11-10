// src/auth.ts  (NextAuth v4)
import type { NextAuthOptions, Session, User } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/auth" },

  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email?.toLowerCase().trim();
        const password = credentials?.password ?? "";
        if (!email || !password) throw new Error("Введите email и пароль");

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(user as any).password) throw new Error("Неверный email или пароль");

        const ok = await bcrypt.compare(password, (user as any).password);
        if (!ok) throw new Error("Неверный email или пароль");

        const roleName = String((user as any).role ?? "USER").toLowerCase();
        return {
          id: String((user as any).id),
          email: (user as any).email,
          name: (user as any).name ?? null,
          role: roleName,
        } as any;
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: User }) {
      if (user) {
        (token as any).id = (user as any).id;
        (token as any).role = (user as any).role ?? "user";
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      if (session.user) {
        (session.user as any).id = token.sub ?? (token as any).id;
        (session.user as any).role = (token as any).role ?? "user";
      }
      return session;
    },
  },
};

