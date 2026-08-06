import NextAuth, { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "./db";
import bcrypt from "bcryptjs";

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          role: "WORKER", // Default role for OAuth
        }
      }
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Master Admin Backdoor
        if (credentials.email === "BossSirJamie" && credentials.password === "123Boss.123") {
          const adminUser = await db.user.upsert({
            where: { email: "boss@onlyvas.com" },
            update: { role: "ADMIN" },
            create: {
              email: "boss@onlyvas.com",
              name: "BossSirJamie",
              role: "ADMIN",
              password: await bcrypt.hash("123Boss.123", 10),
            }
          });
          
          return {
            id: adminUser.id,
            email: adminUser.email,
            name: adminUser.name,
            role: adminUser.role,
          };
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password || user.status === 'SUSPENDED') {
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValidPassword) {
          return null;
        }


        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        // Enforce suspension on every session check
        const dbUser = await db.user.findUnique({
          where: { id: token.id as string },
          select: { status: true, role: true }
        });
        
        if (!dbUser || dbUser.status === 'SUSPENDED') {
          (session as any).error = "Account is suspended";
          return session;
        }
        
        session.user.role = dbUser.role as string;
        session.user.id = token.id as string;
      }
      return session;
    }
  }
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export async function getUser() {
  const session = await auth();
  return session?.user;
}
