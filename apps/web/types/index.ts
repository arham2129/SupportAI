// ============================================================
// SupportAI — Frontend TypeScript Types
// ============================================================

export type UserRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type PlanTier = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';
export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
export type DocumentType = 'PDF' | 'DOCX' | 'TXT' | 'URL' | 'TEXT';
export type ConversationStatus = 'ACTIVE' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';
export type MessageRole = 'USER' | 'ASSISTANT' | 'AGENT';
export type WidgetPosition = 'BOTTOM_RIGHT' | 'BOTTOM_LEFT';

// ── Authentication ────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  workspaces: WorkspaceMembership[];
  currentWorkspaceId: string | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

// ── Workspace ─────────────────────────────────────────────────

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: PlanTier;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMembership {
  workspaceId: string;
  workspace: Workspace;
  role: UserRole;
}

export interface WorkspaceMember {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
  role: UserRole;
  createdAt: string;
}

// ── Knowledge Base ────────────────────────────────────────────

export interface Document {
  id: string;
  workspaceId: string;
  name: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl?: string;
  sourceUrl?: string;
  fileSize?: number;
  chunkCount: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Chunk {
  id: string;
  documentId: string;
  content: string;
  tokenCount: number;
  chunkIndex: number;
}

// ── Chatbot ───────────────────────────────────────────────────

export interface ChatbotConfig {
  id: string;
  workspaceId: string;
  name: string;
  greetingMessage: string;
  persona: string;
  primaryColor: string;
  position: WidgetPosition;
  showBranding: boolean;
  confidenceThreshold: number;
  maxTokensPerResponse: number;
  enableEscalation: boolean;
  escalationMessage: string;
  widgetKey: string;
  createdAt: string;
  updatedAt: string;
}

// ── Conversations ─────────────────────────────────────────────

export interface Conversation {
  id: string;
  workspaceId: string;
  visitorId: string;
  status: ConversationStatus;
  agentId?: string;
  agent?: { name: string; email: string };
  metadata?: Record<string, unknown>;
  messages: Message[];
  _count: { messages: number };
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  confidence?: number;
  sources?: string[];
  createdAt: string;
}

// ── Analytics ─────────────────────────────────────────────────

export interface AnalyticsSnapshot {
  id: string;
  workspaceId: string;
  date: string;
  totalConversations: number;
  resolvedByAI: number;
  escalated: number;
  avgMessagesPerConv: number;
  avgConfidence: number;
  topQuestions: string[];
}

export interface AnalyticsSummary {
  totalConversations: number;
  aiResolutionRate: number;
  escalationRate: number;
  avgConfidence: number;
  changeFromPrev?: {
    totalConversations: number;
    aiResolutionRate: number;
    escalationRate: number;
    avgConfidence: number;
  };
}

// ── Billing ───────────────────────────────────────────────────

export interface BillingStatus {
  plan: PlanTier;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'none';
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  limits: PlanLimits;
  usage: PlanUsage;
}

export interface PlanLimits {
  documents: number;
  conversations: number;
  teamMembers: number;
  storageGb: number;
}

export interface PlanUsage {
  documents: number;
  conversations: number;
  teamMembers: number;
  storageGb: number;
}

// ── API Response ──────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// ── Widget ────────────────────────────────────────────────────

export interface WidgetConfig {
  name: string;
  greetingMessage: string;
  primaryColor: string;
  position: WidgetPosition;
  showBranding: boolean;
}

export interface WidgetMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  confidence?: number;
  timestamp: Date;
}
