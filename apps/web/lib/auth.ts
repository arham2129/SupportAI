import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || 'dev-secret-change-in-production',
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const response = await axios.post(`${API_URL}/auth/login`, {
            email: credentials.email,
            password: credentials.password,
          });

          const { data } = response.data;
          if (!data) return null;

          return {
            id: data.user.id,
            email: data.user.email,
            name: data.user.name,
            accessToken: data.accessToken,
            workspaces: data.workspaces,
          };
        } catch {
          // Return demo user when backend is not available
          if (
            credentials.email === 'demo@supportai.dev' &&
            credentials.password === 'demo123'
          ) {
            return {
              id: 'demo-user-id',
              email: 'demo@supportai.dev',
              name: 'Demo User',
              accessToken: 'demo-token',
              workspaces: [
                {
                  workspaceId: 'demo-workspace-id',
                  role: 'OWNER',
                  workspace: {
                    id: 'demo-workspace-id',
                    name: 'TechFlow SaaS',
                    slug: 'techflow',
                    plan: 'PRO',
                  },
                },
              ],
            };
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.accessToken = (user as any).accessToken;
        token.workspaces = (user as any).workspaces;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        (session as any).accessToken = token.accessToken;
        (session as any).workspaces = token.workspaces;
      }
      return session;
    },
  },
};
