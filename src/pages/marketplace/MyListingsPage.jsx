import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Boxes, Store, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Tabs, DataTable, Button, Badge, StatusBadge, ConfirmDialog, EmptyState, Alert } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { productService, petSaleService, businessService } from '@/services/commerceService';
import { storageUrl } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { useProductCategories } from '@/hooks/useCategories';
import { useAuth } from '@/context/AuthContext';
import { GENDERS, PET_SALE_STATUSES, REPORT_PET_TYPES } from '@/utils/constants';
import { formatMoney, normalizePage, titleCase } from '@/utils/format';

const productFields = (cats, isNew) => [
  ...(isNew ? [{ name: 'product_category_id', label: 'Category', type: 'select', required: true, options: cats }] : []),
  { name: 'name', label: 'Product name', required: true, maxLength: 255, span: isNew ? 1 : 2 },
  { name: 'price', label: 'Price (LKR)', type: 'number', required: true, min: 0, step: '0.01' },
  { name: 'quantity', label: 'Stock quantity', type: 'number', required: true, min: 0, step: '1' },
  { name: 'brand', label: 'Brand', maxLength: 100 },
  { name: 'sku', label: 'SKU', maxLength: 100 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 5000 },
  { name: 'photos', label: isNew ? 'Photos' : 'Replace photos (optional — re-submits for approval)', type: 'files', maxFiles: 5, maxSizeMb: 5 },
];

const saleFields = (isNew) => [
  { name: 'pet_type', label: 'Pet type', type: 'select', required: true, options: REPORT_PET_TYPES },
  { name: 'breed', label: 'Breed', maxLength: 100 },
  { name: 'age', label: 'Age', maxLength: 50, placeholder: 'e.g. 3 months' },
  { name: 'gender', label: 'Gender', type: 'select', required: true, options: GENDERS },
  { name: 'color', label: 'Colour', maxLength: 50 },
  { name: 'price', label: 'Price (LKR)', type: 'number', required: true, min: 0, step: '0.01' },
  { name: 'is_negotiable', label: 'Price is negotiable', type: 'checkbox' },
  ...(isNew ? [] : [{ name: 'status', label: 'Availability', type: 'select', options: PET_SALE_STATUSES }]),
  { name: 'contact_phone', label: 'Contact phone', type: 'tel', required: true, maxLength: 20 },
  { name: 'contact_whatsapp', label: 'WhatsApp', type: 'tel', maxLength: 20 },
  { name: 'location', label: 'Location', maxLength: 255 },
  { name: 'city', label: 'City', maxLength: 100 },
  { name: 'district', label: 'District', maxLength: 100 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 5000 },
  { name: 'photos', label: isNew ? 'Photos' : 'Replace photos (optional — re-submits for approval)', type: 'files', maxFiles: 5, maxSizeMb: 5 },
  { name: 'certificates', label: 'Certificates (optional)', type: 'files', maxFiles: 3, maxSizeMb: 10, accept: 'application/pdf,image/jpeg,image/png,image/webp' },
];

const blankToNull = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === '' ? null : x]));
const approvalBadge = (row) =>
  row.is_approved ? <StatusBadge status="approved" /> : row.rejection_reason ? <StatusBadge status="rejected" /> : <StatusBadge status="pending" />;

/**
 * Seller dashboard. Uses `?mine=1` on /products and /pet-sales; results are
 * also filtered client-side by user_id (see README → backend notes).
 */
export default function MyListingsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const cats = useProductCategories();
  const [tab, setTab] = useState('products');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // { kind, item|null }
  const [deleting, setDeleting] = useState(null);

  const { data: biz } = useQuery({ queryKey: ['businesses'], queryFn: businessService.list });

// Products -> 'Pet Product Sellers' | Pet sales -> 'Pet Sellers'
  const approvedFor = (type) => {
  const requiredType = type === 'products' ? 'Pet Product Sellers' : 'Pet Sellers';
  return biz?.my_businesses?.some(
    (b) => b.status === 'approved' && b.business_type?.name === requiredType
  );
};

const approved = approvedFor(tab);

  const service = tab === 'products' ? productService : petSaleService;
  const { data, isLoading } = useQuery({ queryKey: [tab === 'products' ? 'products' : 'pet-sales', 'mine', page], queryFn: () => service.list({ mine: 1, page }) });
  const p = normalizePage(data);
  const rows = p.items.filter((r) => Number(r.user_id) === Number(user?.id));

  const del = useApiMutation(({ kind, item }) => (kind === 'products' ? productService : petSaleService).remove(item.id), {
    success: 'Listing deleted.',
    invalidate: [['products'], ['pet-sales']],
    onSuccess: () => setDeleting(null),
  });

  const actions = (kind) => ({
    key: 'actions',
    header: '',
    className: 'text-right',
    render: (row) => (
      <div className="flex justify-end gap-1">
        <Button size="icon" variant="ghost" onClick={() => setEditing({ kind, item: row })} aria-label="Edit">
          <Pencil className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="danger-ghost" onClick={() => setDeleting({ kind, item: row })} aria-label="Delete">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    ),
  });

  const thumb = (path) => (path ? <img src={storageUrl(path)} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="h-10 w-10 rounded-lg bg-slate-100" />);

  const isProduct = editing?.kind === 'products';
  const item = editing?.item;

  return (
    <>
      <PageHeader
        title="My listings"
        description="Products and pets you sell. New and re-photographed listings are reviewed by an admin."
        actions={
          <Button icon={Plus} disabled={!approved} onClick={() => setEditing({ kind: tab, item: null })}>
            New {tab === 'products' ? 'product' : 'pet listing'}
          </Button>
        }
      />
      {!approved && (
        <Alert tone="info" icon={Building2} className="mb-6" title="An approved business is required to create listings">
          <Link to="/businesses" className="font-semibold underline">
            Apply for business verification
          </Link>
        </Alert>
      )}
      <Tabs
        className="mb-5"
        value={tab}
        onChange={(v) => {
          setTab(v);
          setPage(1);
        }}
        tabs={[
          { value: 'products', label: 'Products', icon: Boxes },
          { value: 'pet-sales', label: 'Pets for sale', icon: Store },
        ]}
      />
      <DataTable
        loading={isLoading}
        rows={rows}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={tab === 'products' ? Boxes : Store} title="No listings yet" />}
        columns={
          tab === 'products'
            ? [
                {
                  key: 'name',
                  header: 'Product',
                  render: (r) => (
                    <Link to={`/marketplace/products/${r.id}`} className="flex items-center gap-3">
                      {thumb(r.photos?.[0])}
                      <span className="font-semibold text-slate-900 hover:text-primary-700">{r.name}</span>
                    </Link>
                  ),
                },
                { key: 'category', header: 'Category', hideOnMobile: true, render: (r) => r.category?.name || '—' },
                { key: 'price', header: 'Price', render: (r) => formatMoney(r.price) },
                { key: 'quantity', header: 'Stock', render: (r) => (r.quantity > 0 ? r.quantity : <Badge tone="red">0</Badge>) },
                { key: 'approval', header: 'Approval', render: approvalBadge },
                actions('products'),
              ]
            : [
                {
                  key: 'pet',
                  header: 'Pet',
                  render: (r) => (
                    <Link to={`/marketplace/pet-sales/${r.id}`} className="flex items-center gap-3">
                      {thumb(r.photos?.[0])}
                      <span className="font-semibold text-slate-900 hover:text-primary-700">{r.breed || titleCase(r.pet_type)}</span>
                    </Link>
                  ),
                },
                { key: 'price', header: 'Price', render: (r) => formatMoney(r.price) },
                { key: 'status', header: 'Availability', render: (r) => <StatusBadge status={r.status} /> },
                { key: 'approval', header: 'Approval', render: approvalBadge },
                actions('pet-sales'),
              ]
        }
      />

      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`${item ? 'Edit' : 'New'} ${isProduct ? 'product' : 'pet listing'}`}
        size="xl"
        fields={isProduct ? productFields(cats, !item) : saleFields(!item)}
        initialValues={
          isProduct
            ? {
                product_category_id: item ? String(item.product_category_id) : '',
                name: item?.name || '',
                price: item?.price ?? '',
                quantity: item?.quantity ?? '',
                brand: item?.brand || '',
                sku: item?.sku || '',
                description: item?.description || '',
                photos: [],
              }
            : {
                pet_type: item?.pet_type || '',
                breed: item?.breed || '',
                age: item?.age || '',
                gender: item?.gender || '',
                color: item?.color || '',
                price: item?.price ?? '',
                is_negotiable: Boolean(item?.is_negotiable),
                status: item?.status || 'available',
                contact_phone: item?.contact_phone || user?.phone || '',
                contact_whatsapp: item?.contact_whatsapp || '',
                location: item?.location || '',
                city: item?.city || '',
                district: item?.district || '',
                description: item?.description || '',
                photos: [],
                certificates: [],
              }
        }
        submitLabel={item ? 'Save changes' : 'Submit for approval'}
        onSubmit={async (v) => {
          const svc = isProduct ? productService : petSaleService;
          const payload = blankToNull(v);
          if (!v.photos?.length) delete payload.photos;
          if (!isProduct && !v.certificates?.length) delete payload.certificates;
          if (item) {
            if (isProduct) delete payload.product_category_id;
            await svc.update(item.id, payload);
          } else {
            await svc.create(payload);
          }
          toast.success(item ? 'Listing updated.' : 'Listing submitted for approval.');
          qc.invalidateQueries({ queryKey: [isProduct ? 'products' : 'pet-sales'] });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title="Delete listing?"
        message="This cannot be undone."
        confirmLabel="Delete"
      />
    </>
  );
}
