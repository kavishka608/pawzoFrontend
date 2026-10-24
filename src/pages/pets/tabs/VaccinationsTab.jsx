import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Syringe, AlertTriangle, CalendarCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { Card, CardHeader, Button, DataTable, Badge, ConfirmDialog, EmptyState } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { useApiMutation } from '@/hooks/useApi';
import { formatDate, todayInput, toDateInput } from '@/utils/format';
import { nullify } from '../petForm';

const fields = [
  { name: 'vaccine_name', label: 'Vaccine', required: true, maxLength: 150, span: 2 },
  {
    name: 'given_date',
    label: 'Date given',
    type: 'date',
    required: true,
    maxValue: todayInput(),
    validate: (v) => (v > todayInput() ? 'Date given cannot be in the future.' : undefined),
  },
  {
    name: 'next_due_date',
    label: 'Next due',
    type: 'date',
    validate: (v, all) => (all.given_date && v <= all.given_date ? 'Next due must be after the date given.' : undefined),
  },
  { name: 'vet_name', label: 'Vet', maxLength: 100 },
  { name: 'batch_number', label: 'Batch number', maxLength: 100 },
  { name: 'notes', label: 'Notes', type: 'textarea', maxLength: 2000, rows: 3 },
];

const initial = (v) => ({
  vaccine_name: v?.vaccine_name || '',
  given_date: toDateInput(v?.given_date) || todayInput(),
  next_due_date: toDateInput(v?.next_due_date),
  vet_name: v?.vet_name || '',
  batch_number: v?.batch_number || '',
  notes: v?.notes || '',
});

export default function VaccinationsTab({ pet }) {
  const qc = useQueryClient();
  const key = ['pets', pet.id, 'vaccinations'];
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { data: items = [], isLoading } = useQuery({ queryKey: key, queryFn: () => petService.vaccinations(pet.id) });
  const { data: upcoming } = useQuery({ queryKey: [...key, 'upcoming'], queryFn: () => petService.upcomingVaccinations(pet.id) });
  const del = useApiMutation((v) => petService.deleteVaccination(pet.id, v.id), { success: 'Vaccination deleted.', invalidate: [key], onSuccess: () => setDeleting(null) });

  const next = upcoming?.items?.filter((i) => !i.is_overdue)?.[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="!p-5">
          <p className="text-sm text-slate-500">Recorded</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{items.length}</p>
        </Card>
        <Card className="!p-5">
          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            <AlertTriangle className="h-4 w-4 text-rose-500" /> Overdue
          </p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{upcoming?.overdue ?? 0}</p>
        </Card>
        <Card className="!p-5">
          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            <CalendarCheck className="h-4 w-4 text-emerald-500" /> Next due
          </p>
          <p className="mt-1 truncate text-base font-bold text-slate-900">{next ? `${next.vaccine_name} · ${formatDate(next.next_due_date)}` : '—'}</p>
          {next && <p className="text-xs text-slate-500">in {Math.ceil(next.days_until)} days</p>}
        </Card>
      </div>

      <div>
        <CardHeader
          title="Vaccination history"
          icon={Syringe}
          action={
            <Button icon={Plus} onClick={() => setEditing('new')}>
              Record vaccination
            </Button>
          }
        />
        <DataTable
          loading={isLoading}
          rows={items}
          empty={<EmptyState icon={Syringe} title="No vaccinations yet" description="Record vaccines to get due-date reminders." />}
          columns={[
            { key: 'vaccine_name', header: 'Vaccine', render: (v) => <span className="font-semibold text-slate-900">{v.vaccine_name}</span> },
            { key: 'given_date', header: 'Given', render: (v) => formatDate(v.given_date) },
            {
              key: 'next_due_date',
              header: 'Next due',
              render: (v) => {
                if (!v.next_due_date) return '—';
                const overdue = v.next_due_date.slice(0, 10) < todayInput();
                return (
                  <span className="flex items-center gap-2">
                    {formatDate(v.next_due_date)} {overdue && <Badge tone="red">Overdue</Badge>}
                  </span>
                );
              },
            },
            { key: 'vet_name', header: 'Vet', hideOnMobile: true },
            { key: 'batch_number', header: 'Batch', hideOnMobile: true },
            {
              key: 'actions',
              header: '',
              className: 'text-right',
              render: (v) => (
                <div className="flex justify-end gap-1">
                  <Button size="icon" variant="ghost" onClick={() => setEditing(v)} aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="danger-ghost" onClick={() => setDeleting(v)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </div>

      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Record vaccination' : 'Edit vaccination'}
        fields={fields}
        initialValues={initial(editing === 'new' ? null : editing)}
        onSubmit={async (v) => {
          if (editing === 'new') await petService.createVaccination(pet.id, nullify(v));
          else await petService.updateVaccination(pet.id, editing.id, nullify(v));
          toast.success('Vaccination saved.');
          qc.invalidateQueries({ queryKey: key });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title="Delete vaccination?"
        message={`Remove "${deleting?.vaccine_name}" from ${pet.name}'s history?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
