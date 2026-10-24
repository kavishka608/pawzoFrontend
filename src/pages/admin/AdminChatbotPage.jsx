import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { MessageSquareText, Trash2, Eye, Bot, User } from 'lucide-react';
import { PageHeader, DataTable, Button, ConfirmDialog, Modal, Spinner, StatCard, Segmented, Badge, EmptyState } from '@/components/ui';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatDateTime, normalizePage, timeAgo } from '@/utils/format';
import { cn } from '@/components/ui/cn';

export default function AdminChatbotPage() {
  const [who, setWho] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const params = { page, guests_only: who === 'guests' ? 1 : undefined, auth_only: who === 'users' ? 1 : undefined };
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'chatbot', params], queryFn: () => adminService.chatbotConversations(params), placeholderData: keepPreviousData });
  const { data: stats } = useQuery({ queryKey: ['admin', 'chatbot', 'stats'], queryFn: adminService.chatbotStats });
  const del = useApiMutation((c) => adminService.deleteChatbotConversation(c.id), { invalidate: [['admin', 'chatbot']], onSuccess: () => setDeleting(null) });
  const p = normalizePage(data);

  return (
    <>
      <PageHeader title="Chatbot monitor" description="Review assistant conversations and answer sources." />
      {stats && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Conversations" value={stats.total_conversations} icon={MessageSquareText} hint={`${stats.guest_conversations} guest · ${stats.user_conversations} signed-in`} />
          <StatCard label="Messages" value={stats.total_messages} icon={Bot} tone="violet" hint={`${stats.messages_today} today`} />
          <StatCard label="Rule-based answers" value={stats.by_source?.rule} icon={Bot} tone="green" />
          <StatCard label="AI / fallback" value={`${stats.by_source?.openai ?? 0} / ${stats.by_source?.fallback ?? 0}`} icon={Bot} tone="amber" />
        </div>
      )}
      <Segmented className="mb-4" value={who} onChange={(v) => { setWho(v); setPage(1); }} options={[{ value: '', label: 'All' }, { value: 'users', label: 'Signed-in' }, { value: 'guests', label: 'Guests' }]} />
      <DataTable
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={MessageSquareText} title="No conversations" />}
        columns={[
          { key: 'title', header: 'Conversation', render: (c) => <span className="line-clamp-1 max-w-xs font-semibold text-slate-900">{c.title || `#${c.id}`}</span> },
          { key: 'user', header: 'User', render: (c) => (c.user ? <span className="text-sm">{c.user.name}<span className="block text-xs text-slate-400">{c.user.email}</span></span> : <Badge tone="gray">Guest</Badge>) },
          { key: 'count', header: 'Messages', render: (c) => c.message_count ?? c.messages?.length ?? 0 },
          { key: 'last', header: 'Last message', hideOnMobile: true, render: (c) => timeAgo(c.last_message_at) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (c) => (
              <div className="flex justify-end gap-1">
                <Button size="icon" variant="ghost" onClick={() => setViewing(c)} aria-label="View"><Eye className="h-4 w-4" /></Button>
                <Button size="icon" variant="danger-ghost" onClick={() => setDeleting(c)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ),
          },
        ]}
      />
      <ConversationModal conversation={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => del.mutate(deleting)} loading={del.isPending} title="Delete conversation?" confirmLabel="Delete" />
    </>
  );
}

function ConversationModal({ conversation, onClose }) {
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'chatbot', 'detail', conversation?.id], queryFn: () => adminService.chatbotConversation(conversation.id), enabled: Boolean(conversation) });
  return (
    <Modal open={Boolean(conversation)} onClose={onClose} title={conversation?.title || 'Conversation'} description={conversation?.user?.name || 'Guest session'} size="lg">
      {isLoading || !data ? (
        <div className="grid place-items-center py-10"><Spinner /></div>
      ) : (
        <ul className="space-y-3">
          {(data.messages || []).map((m) => (
            <li key={m.id} className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
              <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full', m.role === 'user' ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600')}>
                {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </span>
              <div className={cn('max-w-[80%] rounded-2xl px-3.5 py-2 text-sm', m.role === 'user' ? 'bg-primary-600 text-white' : 'border border-slate-200 bg-white text-slate-700')}>
                <p className="whitespace-pre-wrap">{m.message}</p>
                <p className={cn('mt-1 text-[10px]', m.role === 'user' ? 'text-primary-100' : 'text-slate-400')}>
                  {formatDateTime(m.created_at)}
                  {m.source && ` · ${m.source}`}
                  {m.response_time_ms && ` · ${m.response_time_ms} ms`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
