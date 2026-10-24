import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { PageHeader, Button, Segmented, Select } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { REMINDER_STATUSES, REMINDER_TYPES } from '@/utils/constants';
import { ReminderList, reminderFields, reminderInitial, reminderPayload } from './ReminderList';

export default function RemindersPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState('pending');
  const [type, setType] = useState('');
  const [petId, setPetId] = useState('');
  const [open, setOpen] = useState(false);

  const { data: pets = [] } = useQuery({ queryKey: ['pets'], queryFn: petService.list });
  const { data = [], isLoading } = useQuery({
    queryKey: ['reminders', { status, type, petId }],
    queryFn: () => petService.reminders({ status, type, pet_id: petId }),
  });
  const petOptions = pets.map((p) => ({ value: String(p.id), label: p.name }));

  return (
    <>
      <PageHeader
        title="Reminders"
        description="Everything due across all your pets."
        actions={
          <Button icon={Plus} onClick={() => setOpen(true)} disabled={!pets.length}>
            New reminder
          </Button>
        }
      />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented options={[{ value: '', label: 'All' }, ...REMINDER_STATUSES]} value={status} onChange={setStatus} />
        <div className="grid grid-cols-2 gap-2 sm:w-[28rem]">
          <Select aria-label="Pet" options={petOptions} placeholder="All pets" value={petId} onChange={(e) => setPetId(e.target.value)} />
          <Select aria-label="Type" options={REMINDER_TYPES} placeholder="All types" value={type} onChange={(e) => setType(e.target.value)} />
        </div>
      </div>
      <ReminderList reminders={data} loading={isLoading} invalidateKeys={[['reminders'], ['pets']]} showPet />
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="New reminder"
        fields={reminderFields(true, petOptions)}
        initialValues={reminderInitial()}
        onSubmit={async (v) => {
          await petService.createReminder(v.pet_id, reminderPayload(v));
          toast.success('Reminder created.');
          qc.invalidateQueries({ queryKey: ['reminders'] });
        }}
      />
    </>
  );
}
