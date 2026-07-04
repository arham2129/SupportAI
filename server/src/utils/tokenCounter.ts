/**
 * Approximate token counter.
 * Uses the cl100k_base approximation: ~4 chars per token.
 * This avoids the native tiktoken build complexity.
 * For production accuracy, swap out with the tiktoken library.
 */
export function countTokens(text: string): number {
  // Rough approximation: 1 token ≈ 4 characters (cl100k_base)
  return Math.ceil(text.length / 4);
}

export function truncateToTokens(text: string, maxTokens: number): string {
  const maxChars = maxTokens * 4;
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '...';
}
