import { useEffect, useState } from 'react';
import { Modal, Button, Alert } from '@/components/ui';
import { SchemaForm } from './SchemaForm';
import { useForm } from '@/hooks/useForm';
import { getErrorMessage } from '@/services/apiClient';
import { useUiText } from '@/i18n/useUiText';

/**
 * Modal + SchemaForm + submit handling. `onSubmit(values)` must return a
 * promise; 422 errors are mapped to fields automatically.
 */
export function FormModal({ open, onClose, title, description, fields, initialValues, onSubmit, submitLabel = 'Save', size = 'lg', columns = 2, notice }) {
  const uiText = useUiText();
  const form = useForm(initialValues || {});
  const { reset } = form;

  useEffect(() => {
    if (open) reset(initialValues || {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const [submitting, setSubmitting] = useState(false);
  const formError = form.errors.__form;

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!form.validate(fields)) return;
    setSubmitting(true);
    try {
      await onSubmit(form.values);
      onClose();
    } catch (err) {
      const mapped = form.setServerErrors(err);
      if (!Object.keys(mapped).length) form.setErrors({ __form: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size={size}
      closeOnBackdrop={false}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            {uiText('Cancel')}
          </Button>
          <Button onClick={handleSubmit} loading={submitting}>
            {uiText(submitLabel)}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {notice}
        {formError && <Alert tone="error">{formError}</Alert>}
        <SchemaForm fields={fields} values={form.values} errors={form.errors} setValue={form.setValue} columns={columns} />
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
