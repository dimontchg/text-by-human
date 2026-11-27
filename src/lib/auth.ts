import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 дней
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Email и пароль',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Пароль', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Введите email и пароль');
        }

        const email = credentials.email.trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          throw new Error('Неверный email или пароль');
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) {
          throw new Error('Неверный email или пароль');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          fontSize: user.fontSize,
          dyslexiaMode: user.dyslexiaMode,
        };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        const email = user.email.toLowerCase();
        const existing = await prisma.user.findUnique({ where: { email } });
        if (!existing) {
          await prisma.user.create({
            data: {
              email,
              passwordHash: '',
              name: user.name ?? null,
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { email: (user.email ?? '').toLowerCase() },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.fontSize = dbUser.fontSize;
          token.dyslexiaMode = dbUser.dyslexiaMode;
          token.name = dbUser.name ?? undefined;
        }
      }
      if (trigger === 'update' && session) {
        if (typeof session.fontSize === 'number') token.fontSize = session.fontSize;
        if (typeof session.dyslexiaMode === 'boolean') token.dyslexiaMode = session.dyslexiaMode;
        if (typeof session.name === 'string') token.name = session.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.fontSize = (token.fontSize as number) ?? 1.0;
        session.user.dyslexiaMode = (token.dyslexiaMode as boolean) ?? false;
      }
      return session;
    },
  },
};
