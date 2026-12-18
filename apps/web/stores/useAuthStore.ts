import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '@/lib/api-client';

interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  workspaces: Workspace[];
  currentWorkspaceId: string | null;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  setCurrentWorkspace: (id: string) => void;
  getCurrentWorkspace: () => Workspace | null;
}

const signedOut = { user: null, token: null, workspaces: [], currentWorkspaceId: null };

async function session(token: string, preferred?: string | null) {
  if (!token || typeof token !== 'string') throw new Error('Missing session token');
  const response = await apiClient.get('/auth/me', {
    headers: { Authorization: 'Bearer ' + token },
  });
  const { id, email, name, avatarUrl, memberships } = response.data.data;
  if (!id || !email || !Array.isArray(memberships)) throw new Error('Invalid profile');
  const workspaces: Workspace[] = memberships.map((m: { workspace: Workspace; role: string }) => ({
    ...m.workspace,
    role: m.role,
  }));
  const currentWorkspaceId = workspaces.find(w => w.id === preferred)?.id ?? workspaces[0]?.id ?? null;
  return { token, user: { id, email, name, avatarUrl }, workspaces, currentWorkspaceId };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      async function authenticate(path: string, fields: Record<string, string>) {
        localStorage.removeItem('supportai-token');
        set({ ...signedOut, isLoading: true });
        try {
          const response = await apiClient.post(path, fields);
          const verified = await session(response.data.data.token);
          localStorage.setItem('supportai-token', verified.token);
          set(verified);
        } finally {
          set({ isLoading: false });
        }
      }

      return {
        ...signedOut,
        isLoading: false,
        login: (email, password) => authenticate('/auth/login', { email, password }),
        register: (email, name, password) => authenticate('/auth/register', { email, name, password }),

        logout: () => {
          localStorage.removeItem('supportai-token');
          set(signedOut);
          window.location.href = '/login';
        },

        fetchMe: async () => {
          const { token, currentWorkspaceId } = get();
          if (!token) return;
          try {
            const verified = await session(token, currentWorkspaceId);
            if (get().token === token) set(verified);
          } catch {
            if (get().token === token) {
              localStorage.removeItem('supportai-token');
              set(signedOut);
            }
          }
        },

        setCurrentWorkspace: (id) => set({ currentWorkspaceId: id }),
        getCurrentWorkspace: () => {
          const { workspaces, currentWorkspaceId } = get();
          return workspaces.find(w => w.id === currentWorkspaceId) ?? null;
        },
      };
    },
    {
      name: 'supportai-auth',
      version: 1,
      migrate: () => signedOut,
      partialize: ({ token, currentWorkspaceId }) => ({ token, currentWorkspaceId }),
    }
  )
);
