import { Plan } from './types';

// ============================================================
// PLAN LIMITS
// ============================================================

export const PLAN_LIMITS: Record<Plan, { messagesPerMonth: number | null; documentsTotal: number | null }> = {
  [Plan.FREE]: {
    messagesPerMonth: 50,
    documentsTotal: 5,
  },
  [Plan.PRO]: {
    messagesPerMonth: 2000,
    documentsTotal: 50,
  },
  [Plan.ENTERPRISE]: {
    messagesPerMonth: null, // unlimited
    documentsTotal: null,   // unlimited
  },
};

// ============================================================
// RAG SETTINGS
// ============================================================

export const RAG_SETTINGS = {
  CHUNK_SIZE_TOKENS: 800,
  CHUNK_OVERLAP_TOKENS: 200,
  MIN_SIMILARITY_THRESHOLD: 0.3,
  TOP_K_CHUNKS: 5,
  EMBEDDING_MODEL: 'text-embedding-3-small',
  EMBEDDING_DIMENSIONS: 1536,
  CHAT_MODEL: 'gpt-4o-mini',
  CHAT_TEMPERATURE: 0.3,
  EMBEDDING_BATCH_SIZE: 20,
};

// ============================================================
// RATE LIMITS
// ============================================================

export const RATE_LIMITS = {
  GLOBAL_PER_IP: 100,           // requests per minute
  WIDGET_MESSAGE_PER_VISITOR: 20, // per minute
  DOCUMENT_UPLOAD_PER_WORKSPACE: 10, // per minute
};

// ============================================================
// WIDGET
// ============================================================

export const WIDGET_CONFIG = {
  WINDOW_WIDTH: 380,
  WINDOW_HEIGHT: 540,
  LAUNCHER_SIZE: 56,
  MESSAGE_MAX_WIDTH_PERCENT: 0.85,
};

// ============================================================
// UPLOAD LIMITS
// ============================================================

export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024, // 10 MB
  ALLOWED_MIME_TYPES: ['application/pdf'],
};

// ============================================================
// API PATHS
// ============================================================

export const API_PREFIX = '/api/v1';

export const API_PATHS = {
  // Auth
  AUTH_REGISTER: `${API_PREFIX}/auth/register`,
  AUTH_LOGIN: `${API_PREFIX}/auth/login`,
  AUTH_LOGOUT: `${API_PREFIX}/auth/logout`,
  AUTH_ME: `${API_PREFIX}/auth/me`,

  // Workspaces
  WORKSPACES: `${API_PREFIX}/workspaces`,
  WORKSPACE: (id: string) => `${API_PREFIX}/workspaces/${id}`,
  WORKSPACE_INVITE: (id: string) => `${API_PREFIX}/workspaces/${id}/invite`,

  // Documents
  DOCUMENTS: (workspaceId: string) => `${API_PREFIX}/workspaces/${workspaceId}/documents`,
  DOCUMENT: (workspaceId: string, docId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/documents/${docId}`,
  DOCUMENT_UPLOAD: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/documents/upload`,
  DOCUMENT_URL: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/documents/url`,
  DOCUMENT_TEXT: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/documents/text`,

  // Chatbot
  CHATBOT: (workspaceId: string) => `${API_PREFIX}/workspaces/${workspaceId}/chatbot`,

  // Conversations
  CONVERSATIONS: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/conversations`,
  CONVERSATION: (workspaceId: string, convId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/conversations/${convId}`,

  // Analytics
  ANALYTICS: (workspaceId: string) => `${API_PREFIX}/workspaces/${workspaceId}/analytics`,

  // Billing
  BILLING_STATUS: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/billing/status`,
  BILLING_CHECKOUT: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/billing/checkout`,
  BILLING_PORTAL: (workspaceId: string) =>
    `${API_PREFIX}/workspaces/${workspaceId}/billing/portal`,

  // Widget (public)
  WIDGET_CONFIG: (widgetKey: string) => `${API_PREFIX}/widget/${widgetKey}/config`,
  WIDGET_CONVERSATIONS: (widgetKey: string) =>
    `${API_PREFIX}/widget/${widgetKey}/conversations`,
  WIDGET_MESSAGES: (widgetKey: string, convId: string) =>
    `${API_PREFIX}/widget/${widgetKey}/conversations/${convId}/messages`,
};

// ============================================================
// SOCKET EVENTS
// ============================================================

export const SOCKET_EVENTS = {
  // Widget namespace (/widget)
  WIDGET_JOIN: 'join',
  WIDGET_MESSAGE: 'message',
  WIDGET_TYPING: 'typing',
  WIDGET_ESCALATED: 'escalated',
  WIDGET_AGENT_MESSAGE: 'agent:message',

  // Dashboard namespace (/dashboard)
  DASHBOARD_JOIN_WORKSPACE: 'join:workspace',
  DASHBOARD_AGENT_REPLY: 'agent:reply',
  DASHBOARD_CONVERSATION_NEW: 'conversation:new',
  DASHBOARD_CONVERSATION_ESCALATED: 'conversation:escalated',
  DASHBOARD_MESSAGE_NEW: 'message:new',
};
