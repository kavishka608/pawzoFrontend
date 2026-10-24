import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { HeartPulse, SearchX, Scissors, Store, QrCode, BellRing, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { productService, petSaleService } from '@/services/commerceService';
import { storageUrl } from '@/services/apiClient';
import { ListingCard } from '@/components/shared/ListingCard';
import { formatMoney, titleCase } from '@/utils/format';

const features = [
  { icon: HeartPulse, title: 'Health records', text: 'Vet visits, treatments, medications and documents in one timeline.' },
  { icon: BellRing, title: 'Smart reminders', text: 'Vaccinations, deworming and dose schedules — never miss a date.' },
  { icon: QrCode, title: 'Shareable health QR', text: 'Give a vet or sitter exactly the sections you choose, with expiry.' },
  { icon: SearchX, title: 'Lost & found matching', text: 'Reports are scored against each other by breed, colour, place and photos.' },
  { icon: Scissors, title: 'Trusted services', text: 'Groomers, vets, boarding and walkers from verified businesses.' },
  { icon: Store, title: 'Verified marketplace', text: 'Products and pets listed only by admin-approved sellers.' },
];

export default function LandingPage() {
  const { data: products } = useQuery({ queryKey: ['products', 'landing'], queryFn: () => productService.list({ page: 1 }) });
  const { data: sales } = useQuery({ queryKey: ['pet-sales', 'landing'], queryFn: () => petSaleService.list({ page: 1 }) });

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-primary-50 via-white to-transparent" />
        <div className="absolute -right-40 top-10 -z-10 h-96 w-96 rounded-full bg-primary-200/40 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-20">
          <div>
            <Badge tone="primary" className="mb-5">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified sellers & services
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[56px]">
              The calm, organised home for <span className="text-primary-600">every paw</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Keep health records, get reminders, find lost pets faster and book trusted care — all in one place built for pet parents.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/register" size="lg" iconRight={ArrowRight}>
                Get started free
              </Button>
              <Button as={Link} to="/marketplace/products" size="lg" variant="secondary">
                Browse marketplace
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {features.slice(0, 4).map((f, i) => (
                <div key={f.title} className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft ${i % 2 ? 'translate-y-6' : ''}`}>
                  <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-600">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <p className="font-semibold text-slate-900">{f.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Everything in one dashboard</h2>
        <p className="mt-2 text-slate-500">Pawzo brings together the tools you usually juggle across apps, notes and group chats.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
              <f.icon className="h-6 w-6 text-primary-600" />
              <p className="mt-4 font-semibold text-slate-900">{f.title}</p>
              <p className="mt-1.5 text-sm text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Marketplace previews */}
      {[
        { title: 'Latest products', to: '/marketplace/products', items: products?.data?.slice(0, 4) || [], kind: 'product' },
        { title: 'Pets looking for a home', to: '/marketplace/pet-sales', items: sales?.data?.slice(0, 4) || [], kind: 'sale' },
      ].map((block) =>
        block.items.length ? (
          <section key={block.title} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{block.title}</h2>
              <Link to={block.to} className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {block.items.map((item) =>
                block.kind === 'product' ? (
                  <ListingCard
                    key={item.id}
                    to={`/marketplace/products/${item.id}`}
                    image={storageUrl(item.photos?.[0])}
                    title={item.name}
                    subtitle={item.category?.name}
                    meta={<p className="text-base font-bold text-slate-900">{formatMoney(item.price)}</p>}
                  />
                ) : (
                  <ListingCard
                    key={item.id}
                    to={`/marketplace/pet-sales/${item.id}`}
                    image={storageUrl(item.photos?.[0])}
                    title={`${item.breed || titleCase(item.pet_type)}`}
                    subtitle={[titleCase(item.pet_type), item.age, titleCase(item.gender)].filter(Boolean).join(' · ')}
                    location={item.city}
                    meta={<p className="text-base font-bold text-slate-900">{formatMoney(item.price)}</p>}
                  />
                ),
              )}
            </div>
          </section>
        ) : null,
      )}

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 px-8 py-10 text-white sm:flex-row sm:items-center">
          <div>
            <h3 className="text-2xl font-bold">Ready when your pet needs you.</h3>
            <p className="mt-1 text-slate-300">Create a free account and add your first pet in under a minute.</p>
          </div>
          <Button as={Link} to="/register" size="lg" className="bg-white !text-slate-900 hover:bg-slate-100">
            Create account
          </Button>
        </div>
      </section>
    </div>
  );
}
