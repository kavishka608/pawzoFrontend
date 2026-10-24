import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useState } from 'react';
import { Trash2, RotateCcw } from 'lucide-react';
import { PageHeader, DataTable, Avatar, StatusBadge, Button, ConfirmDialog, Segmented } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

export default function AdminPetsPage() {
  const [filters, setFilters, reset] = useFilters({ status: 'all' });
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'pets', filters],
    queryFn: () => adminService.pets({ ...filters, with_trashed: filters.status === 'all' ? 1 : undefined }),
    placeholderData: keepPreviousData,
  });
  const p = normalizePage(data?.pets);
  const del = useApiMutation((pet) => adminService.deletePet(pet.id), { invalidate: [['admin', 'pets']], onSuccess: () => setAction(null) });
  const restore = useApiMutation((pet) => adminService.restorePet(pet.id), { invalidate: [['admin', 'pets']], onSuccess: () => setAction(null) });

  return (
    <>
      <PageHeader title="Pets" description="All pet profiles across the platform, including removed ones." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey="search"
            searchPlaceholder="Search pet, owner name or email…"
            extra={
              <Segmented
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'active', label: 'Active' },
                  { value: 'trashed', label: 'Removed' },
                ]}
                value={filters.status}
                onChange={(v) => setFilters({ status: v })}
              />
            }
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        columns={[
          {
            key: 'name',
            header: 'Pet',
            render: (pet) => {
              const photo = pet.photos?.find((x) => x.is_primary) || pet.photos?.[0];
              return (
                <div className="flex items-center gap-3">
                  <Avatar src={photo ? storageUrl(photo.path) : null} name={pet.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900">{pet.name}</p>
                    <p className="text-xs text-slate-500">{[titleCase(pet.type), pet.breed].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
              );
            },
          },
          { key: 'owner', header: 'Owner', render: (pet) => <span className="text-sm">{pet.user?.name} <span className="block text-xs text-slate-400">{pet.user?.email}</span></span> },
          { key: 'status', header: 'Status', render: (pet) => <StatusBadge status={pet.deleted_at ? 'removed' : 'active'} /> },
          { key: 'created_at', header: 'Added', hideOnMobile: true, render: (pet) => formatDate(pet.created_at) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (pet) =>
              pet.deleted_at ? (
                <Button size="xs" variant="secondary" icon={RotateCcw} onClick={() => setAction({ type: 'restore', pet })}>
                  Restore
                </Button>
              ) : (
                <Button size="xs" variant="danger-ghost" icon={Trash2} onClick={() => setAction({ type: 'delete', pet })}>
                  Remove
                </Button>
              ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'restore' ? 'primary' : 'danger'}
        title={action?.type === 'restore' ? `Restore ${action?.pet.name}?` : `Remove ${action?.pet.name}?`}
        message={action?.type === 'restore' ? 'The pet profile becomes visible to its owner again.' : 'The profile is soft-deleted and can be restored later.'}
        confirmLabel={action?.type === 'restore' ? 'Restore' : 'Remove'}
        loading={del.isPending || restore.isPending}
        onConfirm={() => (action.type === 'restore' ? restore.mutate(action.pet) : del.mutate(action.pet))}
      />
    </>
  );
}
