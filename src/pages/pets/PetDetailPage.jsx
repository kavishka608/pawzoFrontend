
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import {
  PawPrint,
  Stethoscope,
  Syringe,
  BellRing,
  QrCode,
  ChevronLeft,
} from 'lucide-react';

import { petService } from '@/services/petService';
import { getErrorMessage } from '@/services/apiClient';

import {
  PageLoader,
  ErrorState,
} from '@/components/ui';

import { titleCase } from '@/utils/format';

import OverviewTab from './tabs/OverviewTab';
import HealthRecordsTab from './tabs/HealthRecordsTab';
import VaccinationsTab from './tabs/VaccinationsTab';
import PetRemindersTab from './tabs/PetRemindersTab';
import HealthQrTab from './tabs/HealthQrTab';

import './PetDetailPage.css';

// Existing tabs, labels and icons
const TABS = [
  {
    value: 'overview',
    label: 'Overview',
    icon: PawPrint,
  },
  {
    value: 'health',
    label: 'Health records',
    icon: Stethoscope,
  },
  {
    value: 'vaccinations',
    label: 'Vaccinations',
    icon: Syringe,
  },
  {
    value: 'reminders',
    label: 'Reminders',
    icon: BellRing,
  },
  {
    value: 'qr',
    label: 'Health QR',
    icon: QrCode,
  },
];

export default function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');

  // Existing backend API query
  const {
    data: pet,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['pets', id],
    queryFn: () => petService.get(id),
  });

  if (isLoading) {
    return <PageLoader />;
  }

  if (error) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  if (!pet) {
    return (
      <ErrorState
        message="Pet not found."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="pawzo-pet-detail">

      {/* =====================================
          01. PET PROFILE HEADER
      ===================================== */}

      <header className="pawzo-pet-header">

        {/* Back navigation */}
        <Link
          to="/pets"
          className="pawzo-pet-back"
        >
          <ChevronLeft size={17} />
          <span>All pets</span>
        </Link>

        {/* Pet details */}
        <div className="pawzo-pet-heading">

          <div className="pawzo-pet-heading-icon">
            <PawPrint size={30} strokeWidth={2.1} />
          </div>

          <div className="pawzo-pet-heading-text">

            <h1>{pet.name}</h1>

            <p>
              {[titleCase(pet.type), pet.breed]
                .filter(Boolean)
                .join(' · ')}
            </p>

          </div>

        </div>

        {/* Decorative paw print */}
        <PawPrint
          className="pawzo-pet-header-decoration"
          aria-hidden="true"
        />

      </header>

      {/* =====================================
          02. NAVIGATION TABS
      ===================================== */}

      <nav
        className="pawzo-pet-tabs"
        aria-label="Pet details navigation"
      >

        {TABS.map((item) => {
          const Icon = item.icon;
          const isActive = tab === item.value;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              aria-current={isActive ? 'page' : undefined}
              className={`
                pawzo-pet-tab
                ${isActive ? 'pawzo-pet-tab-active' : ''}
              `}
            >

              <Icon
                size={18}
                strokeWidth={isActive ? 2.2 : 1.8}
              />

              <span>{item.label}</span>

            </button>
          );
        })}

      </nav>

      {/* =====================================
          03. MAIN CONTENT
      ===================================== */}

      <main className="pawzo-pet-content">

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="pawzo-pet-overview">

            <OverviewTab
              pet={pet}
              onDeleted={() => navigate('/pets')}
            />

          </div>
        )}

        {/* HEALTH RECORDS */}
        {tab === 'health' && (
          <HealthRecordsTab pet={pet} />
        )}

        {/* VACCINATIONS */}
        {tab === 'vaccinations' && (
          <VaccinationsTab pet={pet} />
        )}

        {/* REMINDERS */}
        {tab === 'reminders' && (
          <PetRemindersTab pet={pet} />
        )}

        {/* HEALTH QR */}
        {tab === 'qr' && (
          <HealthQrTab pet={pet} />
        )}

      </main>

    </div>
  );
}
