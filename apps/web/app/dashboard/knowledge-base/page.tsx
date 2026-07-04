'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, RefreshCw, Eye, FileText, Globe, AlignLeft, BookOpen, Clock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatDate, formatNumber, cn } from '@/lib/utils';

const sourceStyles: Record<string, { icon: React.ReactNode; bg: string; text: string }> = {
  PDF: { icon: <FileText className="h-4 w-4" />, bg: 'bg-rose-500/10', text: 'text-rose-500' },
  URL: { icon: <Globe className="h-4 w-4" />, bg: 'bg-blue-500/10', text: 'text-blue-500' },
  TEXT: { icon: <AlignLeft className="h-4 w-4" />, bg: 'bg-emerald-500/10', text: 'text-emerald-500' },
};

interface Document {
  id: string;
  title: string;
  sourceType: 'PDF' | 'URL' | 'TEXT';
  status: string;
  chunkCount: number;
  charCount: number;
  createdAt: string;
}

const MOCK_DOCUMENTS: Document[] = [
  { id: 'doc_8f92a4', title: 'Platform Terms of Service', sourceType: 'PDF', status: 'INDEXED', chunkCount: 142, charCount: 45200, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'doc_1d7f3e', title: 'https://supportai.com/pricing', sourceType: 'URL', status: 'INDEXED', chunkCount: 18, charCount: 8100, createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 'doc_6c5b2a', title: 'Internal Knowledge Base FAQ', sourceType: 'TEXT', status: 'INDEXED', chunkCount: 56, charCount: 22400, createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: 'doc_9e4c1b', title: 'API Integration Guide v2.pdf', sourceType: 'PDF', status: 'PROCESSING', chunkCount: 0, charCount: 0, createdAt: new Date().toISOString() },
  { id: 'doc_5a2f8d', title: 'https://supportai.com/docs', sourceType: 'URL', status: 'ERROR', chunkCount: 0, charCount: 0, createdAt: new Date(Date.now() - 86400000 * 12).toISOString() },
];

export default function KnowledgeBasePage() {
  const { currentWorkspaceId } = useAuthStore();
  const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const fetchDocuments = async () => {
    if (!currentWorkspaceId) return;
    try {
      const resp = await apiClient.get(`/workspaces/${currentWorkspaceId}/documents`);
      setDocuments(resp.data.data || []);
    } catch {
      setDocuments(MOCK_DOCUMENTS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDocuments(); }, [currentWorkspaceId]);

  const handleDelete = async () => {
    if (!deleteTarget || !currentWorkspaceId) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/workspaces/${currentWorkspaceId}/documents/${deleteTarget}`);
      setDocuments((d) => d.filter((doc) => doc.id !== deleteTarget));
      toast.success('Document permanently deleted');
    } catch {
      toast.error('Failed to delete document');
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleReprocess = async (docId: string) => {
    if (!currentWorkspaceId) return;
    try {
      await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/${docId}/reprocess`);
      toast.success('Document queued for reprocessing');
      fetchDocuments();
    } catch {
      toast.error('Failed to reprocess document');
    }
  };

  const totalChunks = documents.reduce((sum, doc) => sum + (doc.chunkCount || 0), 0);

  return (
    <div className="page-content space-y-8 p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-text-primary">Knowledge Base</h1>
          <p className="mt-1 text-[13px] text-text-secondary">
            Manage the documents and URLs that your AI uses for context
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/knowledge-base/upload')} className="gap-2 shadow-lg shadow-accent-primary/20">
          <Plus className="h-4 w-4" />
          Add Documentation
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border-default bg-bg-surface p-5 flex items-center gap-4">
           <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
             <BookOpen className="h-5 w-5" />
           </div>
           <div>
             <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">Total Documents</p>
             <p className="text-[24px] font-bold text-text-primary leading-tight mt-0.5">{documents.length}</p>
           </div>
        </div>
        <div className="rounded-xl border border-border-default bg-bg-surface p-5 flex items-center gap-4">
           <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
             <AlignLeft className="h-5 w-5" />
           </div>
           <div>
             <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">Indexed Chunks</p>
             <p className="text-[24px] font-bold text-text-primary leading-tight mt-0.5">{formatNumber(totalChunks)}</p>
           </div>
        </div>
        <div className="rounded-xl border border-border-default bg-bg-surface p-5 flex items-center gap-4">
           <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
             <Clock className="h-5 w-5" />
           </div>
           <div>
             <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">Pending Syncs</p>
             <p className="text-[24px] font-bold text-text-primary leading-tight mt-0.5">
               {documents.filter(d => d.status === 'PROCESSING').length}
             </p>
           </div>
        </div>
      </div>

      <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
        {isLoading ? (
          <SkeletonTable rows={6} cols={6} />
        ) : documents.length === 0 ? (
          <EmptyState
            title="Your Knowledge Base is Empty"
            description="The AI agent currently has no context to answer questions from. Upload PDFs, crawl URLs, or paste text to build your agent's brain."
            action={{
              label: 'Upload First Document',
              onClick: () => router.push('/dashboard/knowledge-base/upload'),
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle bg-bg-inset/50">
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Document Title</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Type</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Status</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Index Size</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Date Added</th>
                  <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {documents.map((doc, i) => {
                  const style = sourceStyles[doc.sourceType] || sourceStyles.TEXT;
                  
                  return (
                    <tr
                      key={doc.id}
                      className="group stagger-item hover:bg-bg-surface-hover/80 transition-colors"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", style.bg, style.text)}>
                            {style.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-text-primary truncate max-w-[300px]">{doc.title}</p>
                            <p className="text-[11px] text-text-tertiary truncate">{doc.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", style.bg, style.text)}>
                          {doc.sourceType}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {doc.status === 'PROCESSING' ? (
                          <div className="flex items-center gap-2">
                             <RefreshCw className="h-3.5 w-3.5 text-accent-primary animate-spin" />
                             <span className="text-[12px] font-medium text-accent-primary">Processing...</span>
                          </div>
                        ) : doc.status === 'ERROR' ? (
                          <div className="flex items-center gap-2">
                             <AlertTriangle className="h-3.5 w-3.5 text-error" />
                             <span className="text-[12px] font-medium text-error">Failed</span>
                          </div>
                        ) : (
                          <StatusBadge status={doc.status} />
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-medium text-text-secondary">{doc.chunkCount} chunks</span>
                          <span className="text-[11px] text-text-tertiary">{formatNumber(doc.charCount)} chars</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[13px] text-text-tertiary">
                        {formatDate(doc.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleReprocess(doc.id)}
                            title="Resync Index"
                            disabled={doc.status === 'PROCESSING'}
                            className="bg-bg-inset hover:bg-bg-surface-active"
                          >
                            <RefreshCw className={cn("h-4 w-4", doc.status === 'PROCESSING' && "animate-spin")} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(doc.id)}
                            title="Delete Document"
                            className="bg-bg-inset text-error hover:bg-error/10 hover:text-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Document"
        description="Are you sure you want to permanently delete this document? The AI will immediately lose context to answers derived from this file. This action cannot be reversed."
        confirmLabel="Force Delete"
        isDestructive
        isLoading={isDeleting}
      />
    </div>
  );
}
