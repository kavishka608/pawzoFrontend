import { useState } from 'react';
import { Sparkles, Copy, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { PageHeader, Card, Button, EmptyState } from '@/components/ui';
import { SchemaForm } from '@/components/forms/SchemaForm';
import { useForm } from '@/hooks/useForm';
import { GENDERS, PET_NAME_STYLES, REPORT_PET_TYPES } from '@/utils/constants';
import { getErrorMessage } from '@/services/apiClient';
import { cn } from '@/components/ui/cn';

const fields = [
  { name: 'type', label: 'Pet type', type: 'select', required: true, options: REPORT_PET_TYPES, maxLength: 50 },
  { name: 'gender', label: 'Gender', type: 'select', required: true, options: GENDERS },
  { name: 'color', label: 'Colour (optional)', maxLength: 50 },
  { name: 'style', label: 'Style', type: 'select', required: true, options: PET_NAME_STYLES },
];

export default function PetNamesPage() {
  const form = useForm({ type: 'dog', gender: 'male', color: '', style: 'Cute' });
  const [names, setNames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favs, setFavs] = useState([]);

  const generate = async (e) => {
    e?.preventDefault();
    if (!form.validate(fields)) return;
    setLoading(true);
    try {
      const res = await petService.generateNames({ ...form.values, color: form.values.color || null });
      setNames(res.names || []);
    } catch (err) {
      if (err?.response?.status === 422) form.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="Pet name generator" description="Twenty fresh ideas in the style you like. Tap a name to copy it." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
        <Card>
          <form onSubmit={generate} className="space-y-5">
            <SchemaForm fields={fields} values={form.values} errors={form.errors} setValue={form.setValue} columns={1} />
            <Button type="submit" icon={Sparkles} loading={loading} className="w-full">
              Generate names
            </Button>
          </form>
          {favs.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Shortlist</p>
              <div className="flex flex-wrap gap-2">
                {favs.map((n) => (
                  <span key={n} className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-700">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
        <Card>
          {names.length === 0 ? (
            <EmptyState icon={Sparkles} title="Your ideas will appear here" description="Pick a type, gender and style, then generate." />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {names.map((n) => {
                const fav = favs.includes(n);
                return (
                  <div key={n} className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 transition hover:border-primary-200 hover:bg-primary-50/50">
                    <button
                      onClick={() => navigator.clipboard?.writeText(n).then(() => toast.success(`Copied "${n}"`), () => {})}
                      className="flex min-w-0 items-center gap-2 text-left"
                    >
                      <span className="truncate font-semibold text-slate-800">{n}</span>
                      <Copy className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-primary-500" />
                    </button>
                    <button onClick={() => setFavs((f) => (fav ? f.filter((x) => x !== n) : [...f, n]))} aria-label="Shortlist">
                      <Heart className={cn('h-4 w-4', fav ? 'fill-rose-500 text-rose-500' : 'text-slate-300 hover:text-rose-400')} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
