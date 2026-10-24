import { useState } from 'react';
import { Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { complaintService } from '@/services/communityService';
import { COMPLAINT_REASONS } from '@/utils/constants';
import { useAuth } from '@/context/AuthContext';

/** "Report a problem" → POST /api/complaints for any supported target. */
export function ReportButton({ targetType, targetId, label = 'Report', size = 'sm', variant = 'ghost' }) {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return null;
  return (
    <>
      <Button size={size} variant={variant} icon={Flag} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="Report a problem"
        description="Our moderators review every report."
        size="md"
        columns={1}
        submitLabel="Submit report"
        initialValues={{ reason: '', description: '' }}
        fields={[
          { name: 'reason', label: 'Reason', type: 'select', required: true, options: COMPLAINT_REASONS },
          { name: 'description', label: 'What happened?', type: 'textarea', required: true, maxLength: 3000, rows: 5 },
        ]}
        onSubmit={async (v) => {
          const res = await complaintService.create({ target_type: targetType, target_id: Number(targetId), ...v });
          toast.success(res.message || 'Report submitted.');
        }}
      />
    </>
  );
}
