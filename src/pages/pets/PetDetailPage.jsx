import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PawPrint, Stethoscope, Syringe, BellRing, QrCode } from 'lucide-react';
import { petService } from '@/services/petService';
import { getErrorMessage } from '@/services/apiClient';
import { PageHeader, Tabs, PageLoader, ErrorState } from '@/components/ui';
import { titleCase } from '@/utils/format';
import OverviewTab from './tabs/OverviewTab';
import HealthRecordsTab from './tabs/HealthRecordsTab';
import VaccinationsTab from './tabs/VaccinationsTab';
import PetRemindersTab from './tabs/PetRemindersTab';
import HealthQrTab from './tabs/HealthQrTab';

const TABS = [
  { value: 'overview', label: 'Overview', icon: PawPrint },
  { value: 'health', label: 'Health records', icon: Stethoscope },
  { value: 'vaccinations', label: 'Vaccinations', icon: Syringe },
  { value: 'reminders', label: 'Reminders', icon: BellRing },
  { value: 'qr', label: 'Health QR', icon: QrCode },
];

export default function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const { data: pet, isLoading, error, refetch } = useQuery({ queryKey: ['pets', id], queryFn: () => petService.get(id) });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;

  return (
    <>
      <PageHeader
        back={{ to: '/pets', label: 'All pets' }}
        title={pet.name}
        description={[titleCase(pet.type), pet.breed].filter(Boolean).join(' · ')}
      />
      <Tabs tabs={TABS} value={tab} onChange={setTab} className="mb-6" />
      {tab === 'overview' && <OverviewTab pet={pet} onDeleted={() => navigate('/pets')} />}
      {tab === 'health' && <HealthRecordsTab pet={pet} />}
      {tab === 'vaccinations' && <VaccinationsTab pet={pet} />}
      {tab === 'reminders' && <PetRemindersTab pet={pet} />}
      {tab === 'qr' && <HealthQrTab pet={pet} />}
    </>
  );
}
