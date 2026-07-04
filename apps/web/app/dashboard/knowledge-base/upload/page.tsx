'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Globe, AlignLeft, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { cn } from '@/lib/utils';

type TabType = 'file' | 'url' | 'text';

export default function UploadPage() {
  const { currentWorkspaceId } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('file');
  const [isLoading, setIsLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: 'file' as TabType, label: 'Upload File', icon: <Upload className="h-4 w-4" /> },
    { id: 'url' as TabType, label: 'From URL', icon: <Globe className="h-4 w-4" /> },
    { id: 'text' as TabType, label: 'Plain Text', icon: <AlignLeft className="h-4 w-4" /> },
  ];

  const handleSubmit = async () => {
    if (!currentWorkspaceId) return;
    setIsLoading(true);

    try {
      if (activeTab === 'file') {
        if (!file) { toast.error('Please select a PDF file'); return; }
        const formData = new FormData();
        formData.append('file', file);
        await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else if (activeTab === 'url') {
        if (!url) { toast.error('Please enter a URL'); return; }
        await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/url`, {
          url, title: urlTitle || url,
        });
      } else {
        if (!textTitle || !textContent) { toast.error('Please enter a title and content'); return; }
        await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/text`, {
          title: textTitle, content: textContent,
        });
      }

      toast.success('Document added', 'Processing has started in the background');
      router.push('/dashboard/knowledge-base');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to add document';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === 'application/pdf') {
      setFile(droppedFile);
    } else {
      toast.error('Only PDF files are supported');
    }
  };

  return (
    <div className="page-content max-w-2xl space-y-sp-6">
      <div>
        <h1 className="text-title-1 text-text-primary">Add Document</h1>
        <p className="mt-1 text-small text-text-secondary">
          Upload content for your AI to learn from
        </p>
      </div>

      <div className="rounded-md border border-border-default bg-bg-surface">
        {/* Tabs */}
        <div className="flex border-b border-border-default">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-sp-2 px-sp-4 py-sp-3 text-small font-medium transition-colors',
                'border-b-2 -mb-px',
                activeTab === tab.id
                  ? 'border-accent-primary text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-sp-6 space-y-sp-5">
          {activeTab === 'file' && (
            <div>
              <input
                ref={fileInput}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => !file && fileInput.current?.click()}
                className={cn(
                  'flex flex-col items-center justify-center rounded-md border-2 border-dashed p-sp-12 text-center transition-colors cursor-pointer',
                  dragOver
                    ? 'border-accent-primary bg-accent-primary/5'
                    : 'border-border-strong hover:border-accent-primary/50 hover:bg-bg-surface-hover'
                )}
              >
                {file ? (
                  <div className="flex items-center gap-sp-3">
                    <FileText className="h-6 w-6 text-accent-primary" />
                    <div className="text-left">
                      <p className="text-body-medium text-text-primary">{file.name}</p>
                      <p className="text-small text-text-secondary">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <Upload className="mb-sp-3 h-8 w-8 text-text-tertiary" />
                    <p className="text-body-medium text-text-primary">Drop PDF here or click to browse</p>
                    <p className="mt-1 text-small text-text-secondary">PDF files up to 10MB</p>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'url' && (
            <>
              <Input
                label="URL"
                placeholder="https://docs.example.com/getting-started"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                type="url"
              />
              <Input
                label="Title (optional)"
                placeholder="Getting Started Guide"
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
              />
            </>
          )}

          {activeTab === 'text' && (
            <>
              <Input
                label="Document Title"
                placeholder="e.g. Refund Policy"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
              />
              <Textarea
                label="Content"
                placeholder="Paste your text content here..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                rows={12}
              />
            </>
          )}

          <div className="flex items-center justify-end gap-sp-3 pt-sp-2">
            <Button variant="secondary" onClick={() => router.back()}>Cancel</Button>
            <Button onClick={handleSubmit} isLoading={isLoading}>
              Add to Knowledge Base
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
