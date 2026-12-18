import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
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
          const response = await axios.post(`${API_URL}/api/v1/auth/login`, {
            email: credentials.email,
            password: credentials.password,
          });

          const { data } = response.data;
          if (!data?.token || !data.user?.id) return null;
          const profile = await axios.get(`${API_URL}/api/v1/auth/me`, {
            headers: { Authorization: `Bearer ${data.token}` },
          });
          const user = profile.data.data;
          if (user.id !== data.user.id || !Array.isArray(user.memberships)) return null;
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            accessToken: data.token,
            workspaces: user.memberships,
          };
        } catch {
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
        if (session.user && typeof token.id === 'string') {
          Object.assign(session.user, { id: token.id });
        }
        (session as any).accessToken = token.accessToken;
        (session as any).workspaces = token.workspaces;
      }
      return session;
    },
  },
};
