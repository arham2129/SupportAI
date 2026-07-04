// ============================================================
// ENUMS
// ============================================================

export enum Plan {
  FREE = 'FREE',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE',
}

export enum MemberRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

export enum DocumentSource {
  PDF = 'PDF',
  URL = 'URL',
  TEXT = 'TEXT',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum WidgetPosition {
  BOTTOM_RIGHT = 'BOTTOM_RIGHT',
  BOTTOM_LEFT = 'BOTTOM_LEFT',
}

export enum ConversationStatus {
  ACTIVE = 'ACTIVE',
  ESCALATED = 'ESCALATED',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum MessageRole {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
  SYSTEM = 'SYSTEM',
  AGENT = 'AGENT',
}

// ============================================================
// CORE ENTITIES
// ============================================================

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  emailVerified?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  createdAt: string;
  updatedAt: string;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  stripeCurrentPeriodEnd?: string | null;
  messageCountThisMonth: number;
  documentCountTotal: number;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: MemberRole;
  joinedAt: string;
  user?: User;
}

export interface Document {
  id: string;
  workspaceId: string;
  title: string;
  sourceType: DocumentSource;
  sourceUrl?: string | null;
  s3Key?: string | null;
  rawText?: string | null;
  status: DocumentStatus;
  errorMessage?: string | null;
  charCount: number;
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  tokenCount: number;
}

export interface Chatbot {
  id: string;
  workspaceId: string;
  name: string;
  greetingMessage: string;
  persona: string;
  primaryColor: string;
  position: WidgetPosition;
  avatarUrl?: string | null;
  showBranding: boolean;
  confidenceThreshold: number;
  maxTokensPerResponse: number;
  enableEscalation: boolean;
  escalationMessage: string;
  widgetKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  workspaceId: string;
  visitorId: string;
  status: ConversationStatus;
  channel: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  escalatedAt?: string | null;
  messages?: Message[];
  _count?: { messages: number };
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  confidenceScore?: number | null;
  sourcesUsed?: MessageSource[] | null;
  tokensUsed?: number | null;
  latencyMs?: number | null;
  createdAt: string;
}

export interface MessageSource {
  documentId: string;
  chunkId: string;
  title: string;
  excerpt: string;
}

export interface AnalyticsSnapshot {
  id: string;
  workspaceId: string;
  date: string;
  totalConversations: number;
  resolvedConversations: number;
  escalatedConversations: number;
  totalMessages: number;
  avgConfidenceScore: number;
  avgResponseTimeMs: number;
  topQuestions?: TopQuestion[] | null;
  unansweredQuestions?: TopQuestion[] | null;
}

export interface TopQuestion {
  question: string;
  count: number;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  error: string;
  code: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
}

// ============================================================
// AUTH TYPES
// ============================================================

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
}

// ============================================================
// WIDGET CONFIG (public, returned without auth)
// ============================================================

export interface WidgetConfig {
  chatbotId: string;
  name: string;
  greetingMessage: string;
  primaryColor: string;
  position: WidgetPosition;
  avatarUrl?: string | null;
  showBranding: boolean;
}

// ============================================================
// SOCKET.IO EVENT TYPES
// ============================================================

export interface SocketMessageEvent {
  conversationId: string;
  message: Message;
}

export interface SocketConversationEvent {
  conversation: Conversation;
}

export interface SocketEscalatedEvent {
  conversation: Conversation;
  message: string;
}

// ============================================================
// BILLING TYPES
// ============================================================

export interface BillingStatus {
  plan: Plan;
  usage: {
    messagesThisMonth: number;
    documentsTotal: number;
  };
  limits: {
    messagesPerMonth: number | null; // null = unlimited
    documentsTotal: number | null;   // null = unlimited
  };
  stripeCurrentPeriodEnd?: string | null;
}
