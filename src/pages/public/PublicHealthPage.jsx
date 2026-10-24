import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Syringe, Pill, Stethoscope, PawPrint, Clock } from 'lucide-react';
import { petService } from '@/services/petService';
import { Card, CardHeader, PageLoader, ErrorState, Badge, EmptyState } from '@/components/ui';
import { formatDate, titleCase } from '@/utils/format';
import { getErrorMessage } from '@/services/apiClient';

/** Read-only page opened from a pet's health QR code (GET /api/public/pets/{token}). */
export default function PublicHealthPage() {
  const { token } = useParams();
  const { data, isLoading, error } = useQuery({ queryKey: ['public-health', token], queryFn: () => petService.publicHealth(token) });

  if (isLoading) return <PageLoader label="Loading shared health record…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorState title={error?.response?.status === 410 ? 'This link has expired' : 'Link not available'} message={getErrorMessage(error)} />
      </div>
    );
  }

  const pet = data.pet;
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft sm:flex-row sm:items-center">
        {pet?.photo_url ? (
          <img src={pet.photo_url} alt={pet.name} className="h-28 w-28 rounded-2xl object-cover" />
        ) : (
          <span className="grid h-28 w-28 place-items-center rounded-2xl bg-primary-50 text-primary-500">
            <PawPrint className="h-12 w-12" />
          </span>
        )}
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-600">Shared health record</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{pet?.name || 'Pet health summary'}</h1>
          <p className="mt-1 text-sm text-slate-500">Shared by {data.shared_by?.owner_name || 'the owner'}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
            <Badge tone="gray">
              <Clock className="h-3 w-3" /> Generated {formatDate(data.generated_at)}
            </Badge>
            {data.expires_at && <Badge tone="amber">Expires {formatDate(data.expires_at)}</Badge>}
          </div>
        </div>
      </div>

      {pet && (
        <Card>
          <CardHeader title="Pet details" icon={PawPrint} />
          <dl className="kv">
            {[
              ['Type', titleCase(pet.type)],
              ['Breed', pet.breed],
              ['Gender', titleCase(pet.gender)],
              ['Date of birth', formatDate(pet.date_of_birth)],
              ['Age', pet.age !== null && pet.age !== undefined ? `${pet.age} yrs` : null],
              ['Colour', pet.color],
              ['Weight', pet.weight ? `${pet.weight} kg` : null],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v || '—'}</dd>
              </div>
            ))}
          </dl>
          {data.characteristics && <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{data.characteristics}</p>}
        </Card>
      )}

      {data.vaccinations && (
        <Card>
          <CardHeader title="Vaccinations" icon={Syringe} />
          {data.vaccinations.length ? (
            <ul className="divide-y divide-slate-100">
              {data.vaccinations.map((v, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-semibold text-slate-800">{v.vaccine_name}</span>
                  <span className="text-slate-500">
                    Given {formatDate(v.given_date)}
                    {v.next_due_date && ` · Next ${formatDate(v.next_due_date)}`}
                    {v.vet_name && ` · ${v.vet_name}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No vaccinations recorded" className="py-6" />
          )}
        </Card>
      )}

      {data.medical_history && (
        <Card>
          <CardHeader title="Medical history" icon={Stethoscope} />
          {data.medical_history.length ? (
            <ol className="space-y-4 border-l-2 border-primary-100 pl-5">
              {data.medical_history.map((r, i) => (
                <li key={i}>
                  <p className="text-xs font-semibold text-primary-600">
                    {formatDate(r.date)} · {titleCase(r.record_type)}
                  </p>
                  <p className="font-semibold text-slate-800">{r.title}</p>
                  {r.description && <p className="text-sm text-slate-600">{r.description}</p>}
                  {r.vet_name && <p className="text-xs text-slate-500">Vet: {r.vet_name}</p>}
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="No medical history" className="py-6" />
          )}
        </Card>
      )}

      {data.medications && (
        <Card>
          <CardHeader title="Medications" icon={Pill} />
          {data.medications.length ? (
            <ul className="divide-y divide-slate-100">
              {data.medications.map((m, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-semibold text-slate-800">
                    {m.medication_name} {m.dosage && <span className="font-normal text-slate-500">· {m.dosage}</span>}
                  </span>
                  <span className="flex items-center gap-2 text-slate-500">
                    {formatDate(m.start_date)} – {m.end_date ? formatDate(m.end_date) : 'ongoing'}
                    {m.is_ongoing && <Badge tone="green">Ongoing</Badge>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No medications" className="py-6" />
          )}
        </Card>
      )}
    </div>
  );
}
