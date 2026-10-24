import { Boxes } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { ListingApprovalPage } from './ListingApprovalPage';

export default function AdminProductsPage() {
  return (
    <ListingApprovalPage
      title="Product approval"
      description="Approve products before they appear in the marketplace."
      icon={Boxes}
      queryKey="products"
      publicPath="/marketplace/products"
      list={adminService.products}
      stats={adminService.productStats}
      approve={adminService.approveProduct}
      reject={adminService.rejectProduct}
      remove={adminService.removeProduct}
      nameOf={(r) => r.name}
      extraColumns={[{ key: 'category', header: 'Category', hideOnMobile: true, render: (r) => r.category?.name || '—' }]}
    />
  );
}
