import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { Button, CardHeader } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { ReminderList, reminderFields, reminderInitial, reminderPayload } from '../ReminderList';

export default function PetRemindersTab({ pet }) {
  const qc = useQueryClient();
  const key = ['pets', pet.id, 'reminders'];
  const [open, setOpen] = useState(false);
  const { data = [], isLoading } = useQuery({ queryKey: key, queryFn: () => petService.petReminders(pet.id) });

  return (
    <>
      <CardHeader
        title={`Reminders for ${pet.name}`}
        description="Auto-generated from vaccinations & medications, plus any you add."
        action={
          <Button icon={Plus} onClick={() => setOpen(true)}>
            Add reminder
          </Button>
        }
      />
      <ReminderList reminders={data} loading={isLoading} invalidateKeys={[key, ['reminders']]} />
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="New reminder"
        fields={reminderFields(true)}
        initialValues={reminderInitial()}
        onSubmit={async (v) => {
          await petService.createReminder(pet.id, reminderPayload(v));
          toast.success('Reminder created.');
          qc.invalidateQueries({ queryKey: key });
          qc.invalidateQueries({ queryKey: ['reminders'] });
        }}
      />
    </>
  );
}
