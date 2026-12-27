import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Textarea } from './Field';
import { useUiText } from '@/i18n/useUiText';

/**
 * Confirmation modal. When `reasonLabel` is set it also collects a required
 * reason (used for reject / flag / cancel actions) and passes it to onConfirm.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
  reasonLabel,
  reasonRequired = true,
  reasonPlaceholder,
}) {
  const uiText = useUiText();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (reasonLabel && reasonRequired && !reason.trim()) {
      setError(uiText('Please provide a reason.'));
      return;
    }
    onConfirm(reason.trim());
  };

  const close = () => {
    setReason('');
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={uiText(title)}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            {uiText('Cancel')}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={handleConfirm} loading={loading} data-autofocus>
            {uiText(confirmLabel)}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-primary-50 text-primary-600'}`}>
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="flex-1 space-y-4">
          {message && <p className="text-sm leading-relaxed text-slate-600">{uiText(message)}</p>}
          {reasonLabel && (
            <Textarea
              label={uiText(reasonLabel)}
              required={reasonRequired}
              rows={3}
              value={reason}
              placeholder={uiText(reasonPlaceholder)}
              onChange={(e) => {
                setReason(e.target.value);
                setError('');
              }}
              error={error}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}
