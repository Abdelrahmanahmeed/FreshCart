import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { LoginUser } from "@/Services/Auth/Signin";
import { getUserIdFromToken } from "@/lib/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const data = await LoginUser({
            email: credentials.email,
            password: credentials.password,
          });

          const userId =
            (data.user as { _id?: string; id?: string })._id ||
            (data.user as { _id?: string; id?: string }).id ||
            getUserIdFromToken(data.token) ||
            data.user.email;

          return {
            id: userId,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            token: data.token,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.accessToken = (user as { token?: string }).token;
        token.role = (user as { role?: string }).role;
        token.userId = user.id;
        token.name = user.name;
        token.email = user.email;
      }

      if (trigger === "update" && session) {
        if (typeof session.name === "string") token.name = session.name;
        if (typeof session.email === "string") token.email = session.email;
        if (typeof session.phone === "string") token.phone = session.phone;
      }

      if (!token.userId && token.accessToken) {
        token.userId =
          getUserIdFromToken(String(token.accessToken)) || undefined;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.name = (token.name as string) || session.user.name;
        session.user.email = (token.email as string) || session.user.email;
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { id?: string }).id = token.userId as string;
        (session.user as { phone?: string }).phone = token.phone as
          | string
          | undefined;
        (session as { accessToken?: string }).accessToken =
          token.accessToken as string;
        (session as { userId?: string }).userId = token.userId as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
};
