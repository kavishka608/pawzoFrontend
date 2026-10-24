import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { petService } from '@/services/petService';
import { Modal, Button, Input, Toggle, Alert, Spinner, Badge } from '@/components/ui';
import { useApiMutation } from '@/hooks/useApi';
import { formatDateTime } from '@/utils/format';
import { getFieldErrors } from '@/services/apiClient';

const browserTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

/** Daily dose times for an ongoing medication record (/api/health-records/{id}/medication-schedule). */
export default function MedicationScheduleModal({ record, onClose }) {
  const qc = useQueryClient();
  const key = ['medication-schedule', record?.id];
  const { data: schedule, isLoading } = useQuery({ queryKey: key, queryFn: () => petService.medicationSchedule(record.id), enabled: Boolean(record) });
  const [times, setTimes] = useState(['08:00']);
  const [timezone, setTimezone] = useState(browserTz());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (record) {
      setTimes(['08:00']);
      setErrors({});
      setTimezone(browserTz());
    }
  }, [record]);

  const create = useApiMutation(() => petService.createMedicationSchedule(record.id, { timezone, times: [...new Set(times)].filter(Boolean) }), {
    success: 'Dose schedule created.',
    invalidate: [key],
    onError: (e) => setErrors(getFieldErrors(e)),
  });
  const toggle = useApiMutation((active) => petService.toggleMedicationSchedule(record.id, active), { success: 'Schedule updated.', invalidate: [key] });
  const remove = useApiMutation(() => petService.deleteMedicationSchedule(record.id), {
    success: 'Schedule deleted.',
    onSuccess: () => qc.setQueryData(key, null),
  });

  return (
    <Modal open={Boolean(record)} onClose={onClose} title="Dose reminders" description={record ? `${record.medication_name}${record.dosage ? ` · ${record.dosage}` : ''}` : ''} size="md">
      {isLoading ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : schedule ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-800">Reminders {schedule.is_active ? 'on' : 'paused'}</p>
              <p className="text-xs text-slate-500">Timezone: {schedule.timezone}</p>
            </div>
            <Toggle checked={schedule.is_active} disabled={toggle.isPending} onChange={(v) => toggle.mutate(v)} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Daily dose times</p>
            <div className="flex flex-wrap gap-2">
              {(schedule.times || []).map((t) => (
                <Badge key={t} tone="primary">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
          {schedule.next_due_at && <p className="text-sm text-slate-600">Next dose: <span className="font-semibold">{formatDateTime(schedule.next_due_at)}</span></p>}
          <Alert tone="info">To change dose times, delete this schedule and create a new one.</Alert>
          <Button variant="danger-ghost" loading={remove.isPending} onClick={() => remove.mutate()}>
            Delete schedule
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Choose when doses are due each day. You&apos;ll get a notification at each time while the medication is active.</p>
          <div className="space-y-2">
            {times.map((t, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input type="time" value={t} onChange={(e) => setTimes((arr) => arr.map((x, idx) => (idx === i ? e.target.value : x)))} className="flex-1" aria-label={`Dose time ${i + 1}`} />
                {times.length > 1 && (
                  <button onClick={() => setTimes((arr) => arr.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Remove time">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            {times.length < 12 && (
              <Button size="sm" variant="ghost" icon={Plus} onClick={() => setTimes((arr) => [...arr, '20:00'])}>
                Add time
              </Button>
            )}
            {(errors.times || errors['times.0'] || errors.health_record) && (
              <p className="text-xs font-medium text-rose-600">{errors.times || errors['times.0'] || errors.health_record}</p>
            )}
          </div>
          <Input label="Timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} error={errors.timezone} hint="IANA name, e.g. Asia/Colombo" />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button loading={create.isPending} onClick={() => create.mutate()}>
              Create schedule
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
