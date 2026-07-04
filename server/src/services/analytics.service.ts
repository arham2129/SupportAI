import prisma from '../config/database';

export async function getAnalytics(
  workspaceId: string,
  from: Date,
  to: Date
) {
  const snapshots = await prisma.analyticsSnapshot.findMany({
    where: {
      workspaceId,
      date: { gte: from, lte: to },
    },
    orderBy: { date: 'asc' },
  });

  // Compute summary totals
  const summary = snapshots.reduce(
    (acc, s) => ({
      totalConversations: acc.totalConversations + s.totalConversations,
      resolvedConversations: acc.resolvedConversations + s.resolvedConversations,
      escalatedConversations: acc.escalatedConversations + s.escalatedConversations,
      totalMessages: acc.totalMessages + s.totalMessages,
      avgConfidenceScore:
        snapshots.length > 0
          ? snapshots.reduce((sum, snap) => sum + snap.avgConfidenceScore, 0) / snapshots.length
          : 0,
      avgResponseTimeMs:
        snapshots.length > 0
          ? Math.round(snapshots.reduce((sum, snap) => sum + snap.avgResponseTimeMs, 0) / snapshots.length)
          : 0,
    }),
    {
      totalConversations: 0,
      resolvedConversations: 0,
      escalatedConversations: 0,
      totalMessages: 0,
      avgConfidenceScore: 0,
      avgResponseTimeMs: 0,
    }
  );

  const resolutionRate =
    summary.totalConversations > 0
      ? Math.round((summary.resolvedConversations / summary.totalConversations) * 100)
      : 0;

  return {
    snapshots,
    summary: { ...summary, resolutionRate },
  };
}

export async function getTopQuestions(workspaceId: string, limit = 10) {
  const snapshots = await prisma.analyticsSnapshot.findMany({
    where: { workspaceId },
    select: { topQuestions: true },
    orderBy: { date: 'desc' },
    take: 30,
  });

  const questionMap = new Map<string, number>();

  for (const snap of snapshots) {
    const questions = snap.topQuestions as Array<{ question: string; count: number }> | null;
    if (questions) {
      for (const q of questions) {
        questionMap.set(q.question, (questionMap.get(q.question) || 0) + q.count);
      }
    }
  }

  return Array.from(questionMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
}

export async function getUnansweredQuestions(workspaceId: string, limit = 10) {
  const snapshots = await prisma.analyticsSnapshot.findMany({
    where: { workspaceId },
    select: { unansweredQuestions: true },
    orderBy: { date: 'desc' },
    take: 30,
  });

  const questionMap = new Map<string, number>();

  for (const snap of snapshots) {
    const questions = snap.unansweredQuestions as Array<{ question: string; count: number }> | null;
    if (questions) {
      for (const q of questions) {
        questionMap.set(q.question, (questionMap.get(q.question) || 0) + q.count);
      }
    }
  }

  return Array.from(questionMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
}
