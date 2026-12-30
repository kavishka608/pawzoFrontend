import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import BusinessesPage from './BusinessesPage';
import { businessService } from '@/services/commerceService';
import { api } from '@/services/apiClient';

const business = { id: 1, name: 'Pawzo', phone: '0771234567', email: 'pawzo@example.com', status: 'pending', documents: [] };
const errorMessage = 'Enter a valid Sri Lankan phone number, e.g. 0771234567 or +94771234567.';

async function openForm(mode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><BusinessesPage /></QueryClientProvider>);
  await screen.findByText('Pawzo');
  fireEvent.click(screen.getByRole('button', { name: mode === 'create' ? 'Apply for verification' : 'Edit details' }));
  const dialog = screen.getByRole('dialog', { name: mode === 'create' ? 'Apply for business verification' : 'Edit business' });
  if (mode === 'create') {
    fireEvent.change(within(dialog).getByLabelText(/Business type/), { target: { value: '1' } });
    fireEvent.change(within(dialog).getByLabelText(/Business name/), { target: { value: 'Pawzo' } });
    fireEvent.change(within(dialog).getByLabelText(/Email/), { target: { value: 'pawzo@example.com' } });
    fireEvent.change(dialog.querySelector('input[type="file"]'), { target: { files: [new File(['doc'], 'document.pdf', { type: 'application/pdf' })] } });
  }
  return dialog;
}

describe.each(['create', 'edit'])('business phone validation in %s form', (mode) => {
  beforeEach(() => {
    vi.spyOn(businessService, 'list').mockResolvedValue({ my_businesses: [business], public_businesses: [] });
    vi.spyOn(businessService, 'types').mockResolvedValue([{ id: 1, name: 'Shop' }]);
    vi.spyOn(businessService, 'create').mockResolvedValue({});
    vi.spyOn(businessService, 'update').mockResolvedValue({});
  });

  it.each(['0771234567', '0112345678', '+94771234567'])('submits valid number %s', async (phone) => {
    const dialog = await openForm(mode);
    fireEvent.change(within(dialog).getByLabelText(/Phone/), { target: { value: phone } });
    fireEvent.click(within(dialog).getByRole('button', { name: mode === 'create' ? 'Submit application' : 'Save' }));
    await waitFor(() => expect(mode === 'create' ? businessService.create : businessService.update).toHaveBeenCalledOnce());
    const args = (mode === 'create' ? businessService.create : businessService.update).mock.calls[0];
    expect((mode === 'create' ? args[0] : args[1]).phone).toBe(phone);
  });

  it.each(['0770000000fff', 'abcdefghij', '077123', '077123456789', ''])('rejects invalid number %s', async (phone) => {
    const dialog = await openForm(mode);
    const input = within(dialog).getByLabelText(/Phone/);
    expect(input).toHaveAttribute('type', 'tel');
    fireEvent.change(input, { target: { value: phone } });
    fireEvent.click(within(dialog).getByRole('button', { name: mode === 'create' ? 'Submit application' : 'Save' }));
    expect(await within(dialog).findByText(phone ? errorMessage : 'Phone is required.')).toBeInTheDocument();
    expect(businessService.create).not.toHaveBeenCalled();
    expect(businessService.update).not.toHaveBeenCalled();
  });
});

describe('rejected business resubmission', () => {
  const rejected = { ...business, status: 'rejected', rejection_reason: 'Please replace the licence.', city: 'Colombo', documents: [{ id: 7, document_type: 'Licence', original_name: 'old.pdf' }] };
  let list;

  beforeEach(() => {
    vi.restoreAllMocks();
    list = vi.spyOn(businessService, 'list').mockResolvedValue({ my_businesses: [rejected], public_businesses: [] });
    vi.spyOn(businessService, 'types').mockResolvedValue([]);
  });

  async function showPage() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    render(<QueryClientProvider client={client}><BusinessesPage /></QueryClientProvider>);
    await screen.findByText('Pawzo');
  }

  async function showResubmit() {
    await showPage();
    fireEvent.click(screen.getByRole('button', { name: 'Resubmit for verification' }));
    return screen.getByRole('dialog', { name: 'Resubmit for verification' });
  }

  function selectDocument(dialog) {
    const file = new File(['replacement'], 'replacement.pdf', { type: 'application/pdf' });
    fireEvent.change(dialog.querySelector('input[type="file"]'), { target: { files: [file] } });
    return file;
  }

  it('shows the resubmit action only on rejected cards', async () => {
    list.mockResolvedValue({ my_businesses: [rejected, { ...business, id: 2, name: 'Pending business' }, { ...business, id: 3, name: 'Approved business', status: 'approved' }], public_businesses: [] });
    await showPage();
    expect(screen.getAllByRole('button', { name: 'Resubmit for verification' })).toHaveLength(1);
  });

  it('prefills details, displays the rejection and existing secure document, and requires replacements', async () => {
    const dialog = await showResubmit();
    expect(within(dialog).getByLabelText(/Business name/)).toHaveValue('Pawzo');
    expect(within(dialog).getByLabelText(/Phone/)).toHaveValue('0771234567');
    expect(within(dialog).getByLabelText(/City/)).toHaveValue('Colombo');
    expect(within(dialog).queryByLabelText(/Business type/)).not.toBeInTheDocument();
    expect(within(dialog).getByText('Please replace the licence.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Licence/ })).toBeInTheDocument();
    expect(within(dialog).getByText(/Existing documents will be replaced/)).toBeInTheDocument();
    const post = vi.spyOn(api, 'post');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Resubmit for verification' }));
    expect(await within(dialog).findByText('Each document needs a type and a file.')).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it('sends multipart data once and updates the existing card on success', async () => {
    const updated = { ...rejected, status: 'pending', rejection_reason: null, documents: [] };
    let resolvePost;
    const post = vi.spyOn(api, 'post').mockImplementation(() => new Promise((resolve) => { resolvePost = resolve; }));
    const dialog = await showResubmit();
    const file = selectDocument(dialog);
    const submit = within(dialog).getByRole('button', { name: 'Resubmit for verification' });
    fireEvent.click(submit);
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(submit).toBeDisabled();
    fireEvent.click(submit);
    expect(post).toHaveBeenCalledTimes(1);
    const [url, body] = post.mock.calls[0];
    expect(url).toBe('/businesses/1/resubmit');
    expect(body).toBeInstanceOf(FormData);
    expect(body.get('name')).toBe('Pawzo');
    expect(body.get('phone')).toBe('0771234567');
    expect(body.get('business_type_id')).toBeNull();
    expect(body.get('documents[0][type]')).toBe('Business registration');
    expect(body.get('documents[0][file]')).toBe(file);
    list.mockResolvedValue({ my_businesses: [updated], public_businesses: [] });
    resolvePost({ data: { business: updated } });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Pending')).toBeInTheDocument();
    expect(screen.queryByText('Please replace the licence.')).not.toBeInTheDocument();
    expect(screen.getAllByText('Pawzo')).toHaveLength(1);
  });

  it('rejects invalid phone numbers and unsupported replacement files', async () => {
    const dialog = await showResubmit();
    const post = vi.spyOn(api, 'post');
    fireEvent.change(within(dialog).getByLabelText(/Phone/), { target: { value: '0770000000fff' } });
    fireEvent.change(dialog.querySelector('input[type="file"]'), { target: { files: [new File(['bad'], 'bad.txt', { type: 'text/plain' })] } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Resubmit for verification' }));
    expect(await within(dialog).findByText(errorMessage)).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a PDF, JPG, JPEG, PNG or WEBP file.')).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it('shows server document validation errors without losing the file', async () => {
    vi.spyOn(api, 'post').mockRejectedValue({ response: { status: 422, data: { errors: { 'documents.0.file': ['The document was rejected.'] } } } });
    const dialog = await showResubmit();
    selectDocument(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Resubmit for verification' }));
    expect(await within(dialog).findByText('The document was rejected.')).toBeInTheDocument();
    expect(within(dialog).getByText('replacement.pdf')).toBeInTheDocument();
  });

  it.each([403, 409, 422, 500])('keeps details and selected files on HTTP %s', async (status) => {
    vi.spyOn(api, 'post').mockRejectedValue({ response: { status, data: { message: 'Resubmission failed.' } } });
    const dialog = await showResubmit();
    selectDocument(dialog);
    fireEvent.change(within(dialog).getByLabelText(/City/), { target: { value: 'Kandy' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Resubmit for verification' }));
    expect(await within(dialog).findByText('Resubmission failed.')).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/City/)).toHaveValue('Kandy');
    expect(within(dialog).getByText('replacement.pdf')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Resubmit for verification' })).toBeEnabled();
  });
});
