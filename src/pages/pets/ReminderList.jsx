import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, X, Pencil, Trash2, BellRing, CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { Button, Badge, StatusBadge, ConfirmDialog, EmptyState, Skeleton, Dropdown } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { useApiMutation } from '@/hooks/useApi';
import { REMINDER_TYPES } from '@/utils/constants';
import { formatDate, formatDateTime, titleCase, toDateInput, toLocalInput } from '@/utils/format';
import { cn } from '@/components/ui/cn';

export const reminderFields = (isNew, petOptions) => [
  ...(isNew && petOptions ? [{ name: 'pet_id', label: 'Pet', type: 'select', required: true, options: petOptions }] : []),
  ...(isNew ? [{ name: 'type', label: 'Type', type: 'select', required: true, options: REMINDER_TYPES }] : []),
  { name: 'title', label: 'Title', required: true, maxLength: 150, span: isNew && !petOptions ? 1 : 2 },
  { name: 'due_date', label: 'Due date', type: 'date', required: true },
  { name: 'remind_at', label: 'Remind me at', type: 'datetime-local', hint: 'Optional exact notification time.' },
  { name: 'description', label: 'Notes', type: 'textarea', maxLength: 2000, rows: 3 },
];

export const reminderInitial = (r) => ({
  pet_id: r?.pet_id ? String(r.pet_id) : '',
  type: r?.type || 'vet_appointment',
  title: r?.title || '',
  due_date: toDateInput(r?.due_date),
  remind_at: toLocalInput(r?.remind_at),
  description: r?.description || '',
});

export const reminderPayload = (v) => ({
  ...(v.type ? { type: v.type } : {}),
  title: v.title,
  due_date: v.due_date,
  remind_at: v.remind_at ? new Date(v.remind_at).toISOString() : null,
  description: v.description || null,
});

const statusOf = (r) => {
  if (r.is_completed) return 'completed';
  if (r.is_dismissed) return 'dismissed';
  if (r.due_date && r.due_date.slice(0, 10) < new Date().toISOString().slice(0, 10)) return 'overdue';
  return 'pending';
};

/** Reminder rows with complete / dismiss / edit / delete actions. */
export function ReminderList({ reminders, loading, invalidateKeys, showPet = false }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const opts = { invalidate: invalidateKeys };
  const complete = useApiMutation((r) => petService.completeReminder(r.id), { ...opts, success: 'Marked as done.' });
  const dismiss = useApiMutation((r) => petService.dismissReminder(r.id), { ...opts, success: 'Reminder dismissed.' });
  const del = useApiMutation((r) => petService.deleteReminder(r.id), { ...opts, success: 'Reminder deleted.', onSuccess: () => setDeleting(null) });

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }
  if (!reminders.length) {
    return <EmptyState icon={BellRing} title="No reminders" description="Reminders for vaccinations, meds and appointments will show up here." />;
  }

  return (
    <>
      <ul className="space-y-3">
        {reminders.map((r) => {
          const status = statusOf(r);
          const done = status === 'completed' || status === 'dismissed';
          return (
            <li
              key={r.id}
              className={cn(
                'flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-soft sm:flex-row sm:items-center',
                status === 'overdue' ? 'border-rose-200' : 'border-slate-200/80',
                done && 'opacity-70',
              )}
            >
              <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', status === 'overdue' ? 'bg-rose-50 text-rose-600' : 'bg-primary-50 text-primary-600')}>
                <CalendarDays className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={cn('font-semibold text-slate-900', done && 'line-through')}>{r.title}</p>
                  <Badge tone="gray">{titleCase(r.type)}</Badge>
                  <StatusBadge status={status} />
                </div>
                <p className="mt-0.5 text-sm text-slate-500">
                  Due {formatDate(r.due_date)}
                  {r.remind_at && ` · reminder ${formatDateTime(r.remind_at)}`}
                  {showPet && r.pet && ` · ${r.pet.name}`}
                </p>
                {r.description && <p className="mt-1 text-sm text-slate-600">{r.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                {!done && (
                  <>
                    <Button size="sm" variant="success" icon={Check} loading={complete.isPending && complete.variables?.id === r.id} onClick={() => complete.mutate(r)}>
                      Done
                    </Button>
                    <Button size="sm" variant="secondary" icon={X} onClick={() => dismiss.mutate(r)}>
                      Dismiss
                    </Button>
                  </>
                )}
                <Dropdown
                  trigger={<Button size="icon" variant="ghost" aria-label="More">⋯</Button>}
                  items={[
                    { label: 'Edit', icon: Pencil, onClick: () => setEditing(r) },
                    { label: 'Delete', icon: Trash2, danger: true, onClick: () => setDeleting(r) },
                  ]}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit reminder"
        fields={reminderFields(false)}
        initialValues={reminderInitial(editing)}
        onSubmit={async (v) => {
          // eslint-disable-next-line no-unused-vars
          const { type, ...payload } = reminderPayload(v);
          await petService.updateReminder(editing.id, payload);
          toast.success('Reminder updated.');
          invalidateKeys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title="Delete reminder?"
        message={`"${deleting?.title}" will be permanently removed.`}
        confirmLabel="Delete"
      />
    </>
  );
}
