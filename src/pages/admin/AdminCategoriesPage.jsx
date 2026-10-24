import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Tabs, DataTable, Button, StatusBadge, ConfirmDialog, Segmented, EmptyState } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { adminService } from '@/services/adminService';
import { useApiMutation } from '@/hooks/useApi';
import { LISTING_CATEGORY_GROUPS } from '@/utils/constants';

const TABS = [
  { value: 'business-types', label: 'Business types' },
  { value: 'product-categories', label: 'Product categories' },
  { value: 'listing-categories', label: 'Pet / service / rental categories' },
];

const slugFields = [
  { name: 'name', label: 'Name', required: true, maxLength: 255 },
  { name: 'icon', label: 'Icon (name or emoji)', maxLength: 255 },
  { name: 'sort_order', label: 'Sort order', type: 'number', min: 0, step: '1' },
  { name: 'is_active', label: 'Active', type: 'checkbox' },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 2000, rows: 3 },
];

const listingFields = (isNew) => [
  ...(isNew
    ? [
        { name: 'group', label: 'Group', type: 'select', required: true, options: LISTING_CATEGORY_GROUPS },
        { name: 'value', label: 'Value (machine key)', required: true, maxLength: 30, pattern: /^[a-z][a-z0-9_-]*$/, patternMessage: 'Lowercase letters, numbers, _ or - (start with a letter).' },
      ]
    : []),
  { name: 'name', label: 'Display name', required: true, maxLength: 100 },
  { name: 'sort_order', label: 'Sort order', type: 'number', min: 0, max: 1000000, step: '1' },
  { name: 'is_active', label: 'Active', type: 'checkbox' },
];

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('business-types');
  const [group, setGroup] = useState('pet');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const api = {
    'business-types': { list: adminService.businessTypes, create: adminService.createBusinessType, update: adminService.updateBusinessType, del: adminService.deleteBusinessType },
    'product-categories': { list: adminService.productCategories, create: adminService.createProductCategory, update: adminService.updateProductCategory, del: adminService.deleteProductCategory },
    'listing-categories': { list: () => adminService.listingCategories(group), create: adminService.createListingCategory, update: adminService.updateListingCategory, del: adminService.deleteListingCategory },
  }[tab];

  const key = ['admin', tab, tab === 'listing-categories' ? group : 'all'];
  const { data = [], isLoading } = useQuery({ queryKey: key, queryFn: api.list });
  const del = useApiMutation((row) => api.del(row.id), { invalidate: [['admin', tab], ['listing-categories'], ['business-types'], ['product-categories']], onSuccess: () => setDeleting(null) });
  const isListing = tab === 'listing-categories';
  const isNew = editing === 'new';

  return (
    <>
      <PageHeader
        title="Categories & types"
        description="Options users pick from when creating businesses, products, pets, services and rentals."
        actions={<Button icon={Plus} onClick={() => setEditing('new')}>Add</Button>}
      />
      <Tabs className="mb-5" tabs={TABS} value={tab} onChange={setTab} />
      {isListing && <Segmented className="mb-4" options={LISTING_CATEGORY_GROUPS} value={group} onChange={setGroup} />}
      <DataTable
        loading={isLoading}
        rows={data}
        empty={<EmptyState icon={FolderTree} title="No entries yet" />}
        columns={[
          { key: 'name', header: 'Name', render: (r) => <span className="font-semibold text-slate-900">{r.icon && !isListing ? `${r.icon} ` : ''}{r.name}</span> },
          { key: isListing ? 'value' : 'slug', header: isListing ? 'Value' : 'Slug', render: (r) => <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{isListing ? r.value : r.slug}</code> },
          { key: 'sort_order', header: 'Order', hideOnMobile: true },
          { key: 'is_active', header: 'Status', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-1">
                <Button size="icon" variant="ghost" onClick={() => setEditing(r)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="danger-ghost" onClick={() => setDeleting(r)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ),
          },
        ]}
      />
      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`${isNew ? 'Add' : 'Edit'} ${TABS.find((t) => t.value === tab).label.toLowerCase().replace(/s$/, '')}`}
        size="md"
        fields={isListing ? listingFields(isNew) : slugFields}
        initialValues={
          isListing
            ? { group, value: '', name: editing?.name || '', sort_order: editing?.sort_order ?? 0, is_active: isNew ? true : Boolean(editing?.is_active) }
            : { name: editing?.name || '', icon: editing?.icon || '', description: editing?.description || '', sort_order: editing?.sort_order ?? 0, is_active: isNew ? true : Boolean(editing?.is_active) }
        }
        onSubmit={async (v) => {
          const payload = { ...v, sort_order: Number(v.sort_order || 0), is_active: Boolean(v.is_active) };
          ['icon', 'description'].forEach((k) => payload[k] === '' && (payload[k] = null));
          if (isNew) await api.create(payload);
          else {
            delete payload.group;
            delete payload.value;
            await api.update(editing.id, payload);
          }
          toast.success('Saved.');
          if (isListing && isNew) setGroup(v.group);
          qc.invalidateQueries({ queryKey: ['admin', tab] });
          qc.invalidateQueries({ queryKey: ['listing-categories'] });
          qc.invalidateQueries({ queryKey: ['business-types'] });
          qc.invalidateQueries({ queryKey: ['product-categories'] });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title={`Delete “${deleting?.name}”?`}
        message="Entries already in use can't be deleted — deactivate them instead."
        confirmLabel="Delete"
      />
    </>
  );
}
