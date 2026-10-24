import { Store } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { StatusBadge } from '@/components/ui';
import { titleCase } from '@/utils/format';
import { ListingApprovalPage } from './ListingApprovalPage';

export default function AdminPetSalesPage() {
  return (
    <ListingApprovalPage
      title="Pet sale approval"
      description="Check pet listings and certificates before publishing."
      icon={Store}
      queryKey="pet-sales"
      publicPath="/marketplace/pet-sales"
      list={adminService.petSales}
      stats={adminService.petSaleStats}
      approve={adminService.approvePetSale}
      reject={adminService.rejectPetSale}
      remove={adminService.removePetSale}
      nameOf={(r) => `${r.breed || titleCase(r.pet_type)} (${titleCase(r.gender)})`}
      extraColumns={[
        { key: 'certs', header: 'Certificates', hideOnMobile: true, render: (r) => r.certificates?.length || 0 },
        { key: 'availability', header: 'Availability', hideOnMobile: true, render: (r) => <StatusBadge status={r.status} /> },
      ]}
    />
  );
}
