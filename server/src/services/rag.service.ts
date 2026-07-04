import prisma from '../config/database';
import { openai, isOpenAIConfigured } from '../config/openai';
import { generateEmbeddings } from './embedding.service';
import { RAG_SETTINGS } from '../../../packages/shared/constants';
import { logger } from '../utils/logger';

interface RetrievedChunk {
  id: string;
  content: string;
  documentId: string;
  chunkIndex: number;
  similarity: number;
  documentTitle: string;
}

interface RAGResult {
  content: string;
  confidenceScore: number;
  sourcesUsed: Array<{
    documentId: string;
    chunkId: string;
    title: string;
    excerpt: string;
  }>;
  tokensUsed: number;
  latencyMs: number;
  shouldEscalate: boolean;
}

/**
 * Full RAG query pipeline:
 * 1. Embed query
 * 2. Vector search
 * 3. Assemble context + prompt
 * 4. Call OpenAI
 * 5. Compute confidence score
 * 6. Check escalation threshold
 */
export async function runRAGQuery(params: {
  userMessage: string;
  workspaceId: string;
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
  chatbot: {
    persona: string;
    name: string;
    maxTokensPerResponse: number;
    confidenceThreshold: number;
    enableEscalation: boolean;
    escalationMessage: string;
  };
}): Promise<RAGResult> {
  const startTime = Date.now();
  const { userMessage, workspaceId, conversationHistory, chatbot } = params;

  // Step 1: Embed query (or use mock if not configured)
  let chunks: RetrievedChunk[] = [];
  let confidenceScore = 0;

  if (isOpenAIConfigured()) {
    const [queryEmbedding] = await generateEmbeddings([userMessage]);

    // Step 2: Vector search via pgvector
    const vectorStr = `[${queryEmbedding.join(',')}]`;
    const rawChunks = await prisma.$queryRawUnsafe<
      Array<{
        id: string;
        content: string;
        documentId: string;
        chunkIndex: number;
        similarity: number;
        title: string;
      }>
    >(
      `SELECT dc.id, dc.content, dc."documentId", dc."chunkIndex",
              1 - (dc.embedding <=> $1::vector) AS similarity,
              d.title
       FROM "DocumentChunk" dc
       JOIN "Document" d ON dc."documentId" = d.id
       WHERE d."workspaceId" = $2
         AND d.status = 'COMPLETED'
         AND dc.embedding IS NOT NULL
       ORDER BY dc.embedding <=> $1::vector
       LIMIT ${RAG_SETTINGS.TOP_K_CHUNKS}`,
      vectorStr,
      workspaceId
    );

    // Filter by minimum similarity
    chunks = rawChunks
      .filter((c) => Number(c.similarity) > RAG_SETTINGS.MIN_SIMILARITY_THRESHOLD)
      .map((c) => ({
        id: c.id,
        content: c.content,
        documentId: c.documentId,
        chunkIndex: c.chunkIndex,
        similarity: Number(c.similarity),
        documentTitle: c.title,
      }));

    // Step 5: Compute confidence score
    if (chunks.length === 0) {
      confidenceScore = 0.0;
    } else if (chunks[0].similarity > 0.8) {
      confidenceScore = chunks[0].similarity;
    } else {
      const top3 = chunks.slice(0, 3);
      confidenceScore = top3.reduce((sum, c) => sum + c.similarity, 0) / top3.length;
    }
  }

  // Step 3: Assemble context + system prompt
  const contextText =
    chunks.length > 0
      ? chunks.map((c) => `${c.content}\n(Source: ${c.documentTitle})`).join('\n\n---\n\n')
      : 'No relevant documents found in the knowledge base.';

  const systemPrompt = `${chatbot.persona}

Use the following context to answer the user's question. If the context doesn't contain enough information to answer confidently, say so honestly. Always be concise and helpful.

Context:
---
${contextText}
---

Conversation history is included in the messages. Always respond in a helpful, professional tone.`;

  let responseContent = '';
  let tokensUsed = 0;

  if (isOpenAIConfigured()) {
    // Step 4: Call OpenAI
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-10), // last 10 messages
      { role: 'user', content: userMessage },
    ];

    const response = await openai.chat.completions.create({
      model: RAG_SETTINGS.CHAT_MODEL,
      messages,
      max_tokens: chatbot.maxTokensPerResponse,
      temperature: RAG_SETTINGS.CHAT_TEMPERATURE,
    });

    responseContent = response.choices[0].message.content || "I'm sorry, I couldn't generate a response.";
    tokensUsed = response.usage?.total_tokens || 0;
  } else {
    // Fallback response when OpenAI is not configured
    responseContent = `Thank you for your message! I'm ${chatbot.name}, your AI support assistant. I can help answer questions about our products and services. Please note that AI responses are currently in demo mode — connect an OpenAI API key to enable full AI-powered responses.`;
    confidenceScore = 0.5;
  }

  const latencyMs = Date.now() - startTime;

  // Step 6: Check escalation
  const shouldEscalate =
    chatbot.enableEscalation && confidenceScore < chatbot.confidenceThreshold;

  if (shouldEscalate) {
    responseContent += `\n\n${chatbot.escalationMessage}`;
  }

  const sourcesUsed = chunks.map((c) => ({
    documentId: c.documentId,
    chunkId: c.id,
    title: c.documentTitle,
    excerpt: c.content.slice(0, 200) + (c.content.length > 200 ? '...' : ''),
  }));

  logger.info(
    { workspaceId, confidenceScore, chunksRetrieved: chunks.length, shouldEscalate, latencyMs },
    'RAG query completed'
  );

  return { content: responseContent, confidenceScore, sourcesUsed, tokensUsed, latencyMs, shouldEscalate };
}
