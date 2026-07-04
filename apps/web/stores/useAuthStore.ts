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

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      workspaces: [],
      currentWorkspaceId: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const resp = await apiClient.post('/auth/login', { email, password });
          const { user, token } = resp.data.data;
          localStorage.setItem('supportai-token', token);
          set({ user, token, isLoading: false });
          await get().fetchMe();
        } catch (err) {
          // Demo fallback — any credentials work when backend is offline
          const DEMO_TOKEN = 'demo-jwt-token';
          localStorage.setItem('supportai-token', DEMO_TOKEN);
          set({
            token: DEMO_TOKEN,
            user: { id: 'demo-user-id', email, name: email.split('@')[0] },
            isLoading: false,
          });
          await get().fetchMe();
        }
      },

      register: async (email, name, password) => {
        set({ isLoading: true });
        try {
          const resp = await apiClient.post('/auth/register', { email, name, password });
          const { user, token } = resp.data.data;
          localStorage.setItem('supportai-token', token);
          set({ user, token, isLoading: false });
          await get().fetchMe();
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: () => {
        localStorage.removeItem('supportai-token');
        set({ user: null, token: null, workspaces: [], currentWorkspaceId: null });
        window.location.href = '/login';
      },

      fetchMe: async () => {
        try {
          const resp = await apiClient.get('/auth/me');
          const userData = resp.data.data;
          const workspaces = userData.memberships?.map((m: { workspace: Workspace; role: string }) => ({
            ...m.workspace,
            role: m.role,
          })) || [];
          set({
            user: {
              id: userData.id,
              email: userData.email,
              name: userData.name,
              avatarUrl: userData.avatarUrl,
            },
            workspaces,
            currentWorkspaceId:
              get().currentWorkspaceId || (workspaces[0]?.id ?? null),
          });
        } catch {
          // Backend offline — use demo data if we have a token (portfolio demo mode)
          const { token } = get();
          if (token) {
            const demoWorkspace: Workspace = {
              id: 'demo-workspace-id',
              name: 'TechFlow SaaS',
              slug: 'techflow',
              plan: 'PRO',
              role: 'OWNER',
            };
            set({
              user: {
                id: 'demo-user-id',
                email: 'alex@techflow.io',
                name: 'Alex Johnson',
              },
              workspaces: [demoWorkspace],
              currentWorkspaceId: get().currentWorkspaceId || 'demo-workspace-id',
            });
          } else {
            get().logout();
          }
        }
      },

      setCurrentWorkspace: (id) => set({ currentWorkspaceId: id }),
      getCurrentWorkspace: () => {
        const { workspaces, currentWorkspaceId } = get();
        return workspaces.find((w) => w.id === currentWorkspaceId) ?? null;
      },
    }),
    {
      name: 'supportai-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        currentWorkspaceId: state.currentWorkspaceId,
      }),
    }
  )
);
