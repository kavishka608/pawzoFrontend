import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, PawPrint } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { PageHeader, Button, CardGridSkeleton, EmptyState, ErrorState, Badge } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FormModal } from '@/components/forms/FormModal';
import { useListingCategories } from '@/hooks/useCategories';
import { petAge, titleCase } from '@/utils/format';
import { petFields, petInitial, nullify } from './petForm';

export default function PetsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { options: typeOptions } = useListingCategories('pet');
  const { data: pets = [], isLoading, error, refetch } = useQuery({ queryKey: ['pets'], queryFn: petService.list });

  return (
    <>
      <PageHeader
        title="My pets"
        description="Profiles, photos and everything health-related for each of your pets."
        actions={
          <Button icon={Plus} onClick={() => setOpen(true)}>
            Add pet
          </Button>
        }
      />
      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : pets.length === 0 ? (
        <EmptyState
          icon={PawPrint}
          title="No pets yet"
          description="Add your first pet to start tracking vaccinations, health records and reminders."
          action={
            <Button icon={Plus} onClick={() => setOpen(true)}>
              Add your first pet
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((pet) => {
            const primary = pet.photos?.find((p) => p.is_primary) || pet.photos?.[0];
            return (
              <ListingCard
                key={pet.id}
                to={`/pets/${pet.id}`}
                image={storageUrl(primary?.path)}
                title={pet.name}
                subtitle={[titleCase(pet.type), pet.breed].filter(Boolean).join(' · ')}
                badges={pet.gender ? <Badge tone="primary">{titleCase(pet.gender)}</Badge> : null}
                meta={
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    {petAge(pet.date_of_birth) && <span>Age: {petAge(pet.date_of_birth)}</span>}
                    {pet.weight && <span>Weight: {Number(pet.weight)} kg</span>}
                    {pet.color && <span>Colour: {pet.color}</span>}
                  </div>
                }
              />
            );
          })}
        </div>
      )}

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a pet"
        description="You can add photos after creating the profile."
        fields={petFields(typeOptions)}
        initialValues={petInitial()}
        submitLabel="Create pet"
        onSubmit={async (values) => {
          await petService.create(nullify(values));
          toast.success('Pet created.');
          qc.invalidateQueries({ queryKey: ['pets'] });
        }}
      />
    </>
  );
}
