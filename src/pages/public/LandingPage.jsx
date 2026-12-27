
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  HeartPulse,
  SearchX,
  Scissors,
  Store,
  QrCode,
  BellRing,
  ArrowRight,
  ShieldCheck,
  PawPrint,
  Heart,
  Sparkles,
} from 'lucide-react';

import { Button, Badge } from '@/components/ui';
import { productService, petSaleService } from '@/services/commerceService';
import { storageUrl } from '@/services/apiClient';
import { ListingCard } from '@/components/shared/ListingCard';
import { formatMoney, titleCase } from '@/utils/format';
import { useTranslation } from 'react-i18next';
import './LandingPageAnimations.css';

const features = [
  { icon: HeartPulse, title: 'public.healthRecords', text: 'public.featureHealthText' },
  { icon: BellRing, title: 'public.smartReminders', text: 'public.featureRemindersText' },
  { icon: QrCode, title: 'public.shareableQr', text: 'public.featureQrText' },
  { icon: SearchX, title: 'public.lostFoundMatching', text: 'public.featureMatchingText' },
  { icon: Scissors, title: 'public.trustedServices', text: 'public.featureServicesText' },
  { icon: Store, title: 'public.verifiedMarketplace', text: 'public.featureMarketplaceText' },
];

export default function LandingPage() {
  const { t } = useTranslation();
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    const elements = page.querySelectorAll('.pawzo-reveal');

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('pawzo-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('pawzo-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px',
    });

    elements.forEach((element) => observer.observe(element));
    page.classList.add('pawzo-motion-ready');

    return () => observer.disconnect();
  }, []);

  // Existing API Queries
  const { data: products } = useQuery({
    queryKey: ['products', 'landing'],
    queryFn: () => productService.list({ page: 1 }),
  });

  const { data: sales } = useQuery({
    queryKey: ['pet-sales', 'landing'],
    queryFn: () => petSaleService.list({ page: 1 }),
  });

  return (
    <div ref={pageRef} className="overflow-hidden bg-white">

      {/* ========== 01. HERO ========== */}
<section className="pawzo-hero relative isolate min-h-[480px] overflow-hidden bg-[#f7f3fb] sm:min-h-[540px] lg:min-h-[620px]">

  {/* Soft background gradient (no photo) */}
  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#f9f5fc] via-[#f7f3fb] to-[#f3eeff]" />

  <PawPrint className="pawzo-float pointer-events-none absolute left-[5%] top-20 h-12 w-12 text-primary-300/40" />
  <Heart className="pawzo-float-delay pointer-events-none absolute right-[8%] top-20 h-9 w-9 text-pink-300/50" />
  <Sparkles className="pawzo-float pointer-events-none absolute bottom-36 right-[42%] h-8 w-8 text-primary-300/50" />

  <div className="relative mx-auto flex min-h-[480px] max-w-7xl items-center px-4 pb-24 pt-12 sm:min-h-[540px] sm:px-6 sm:pb-28 sm:pt-14 lg:min-h-[620px] lg:justify-between lg:px-8 lg:pb-32 lg:pt-16">

    {/* ===== LEFT: HERO GIF ===== */}
    <div className="pawzo-hero-gif relative hidden w-full max-w-[520px] items-center justify-center lg:flex">
      <div className="absolute h-[420px] w-[420px] rounded-full bg-[#f3eeff] blur-3xl opacity-80" />
      <img
        src="/images/landing/Pawzo_Hero_Animation.gif"
        alt={t('public.heroImageAlt')}
        className="relative z-10 w-full h-auto object-contain drop-shadow-xl"
      />
      <div className="absolute bottom-6 right-4 z-20 rounded-2xl border border-primary-100 bg-white/95 px-5 py-3 shadow-lg backdrop-blur">
        <span className="flex items-center gap-2 text-sm font-bold text-primary-600">
          <PawPrint className="h-4 w-4" />
          {t('public.footer')}
        </span>
      </div>
    </div>

    {/* ===== RIGHT: HERO TEXT ===== */}
    <div className="pawzo-hero-content w-full max-w-[565px] rounded-3xl bg-white/60 p-6 backdrop-blur-[3px] sm:p-9 lg:ml-auto lg:bg-transparent lg:p-0 lg:backdrop-blur-none">

      <Badge tone="primary" className="mb-5">
        <ShieldCheck className="h-3.5 w-3.5" />
        {t('public.verified')}
      </Badge>

      <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[56px]">
        {t('public.heroTitle')}
      </h1>

      <p className="mt-5 max-w-xl text-lg text-slate-600">
        {t('public.heroDescription')}
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button as={Link} to="/register" size="lg" iconRight={ArrowRight}>
          {t('public.getStarted')}
        </Button>

        <Button as={Link} to="/marketplace/products" size="lg" variant="secondary">
          {t('public.browseMarketplace')}
        </Button>
      </div>

    </div>
  </div>

  {/* Bottom Wave */}
  <svg
    className="pointer-events-none absolute bottom-[-1px] left-0 h-[90px] w-full sm:h-[125px]"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      fill="#ffffff"
      d="M0,65 C230,145 395,145 650,82 C940,0 1140,28 1440,72 L1440,150 L0,150 Z"
    />
  </svg>

</section>

      {/* ========== 02. WELCOME ========== */}
      <section className="relative overflow-hidden bg-white px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

        <PawPrint className="pointer-events-none absolute right-[8%] top-12 h-10 w-10 text-primary-100" />
        <Heart className="pointer-events-none absolute bottom-12 left-[8%] h-8 w-8 text-pink-100" />

        <div className="mx-auto max-w-7xl">

          <div className="pawzo-reveal mb-14 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary-600">
              {t('public.madeFor')}
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t('public.welcome')}
            </h2>

            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-primary-500" />
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

            {/* Welcome Image */}
            <div className="pawzo-reveal pawzo-reveal-left relative mx-auto w-full max-w-[520px]">

              <div className="absolute -left-5 -top-5 h-44 w-44 rounded-full bg-primary-100/70" />
              <div className="absolute -bottom-5 -right-5 h-52 w-52 rounded-full bg-pink-100/70" />

              <img
                src="/images/landing/pawzo-welcome.png"
                alt={t('public.welcomeImageAlt')}
                loading="lazy"
                className="relative aspect-[5/4] w-full rounded-[38%_42%_35%_35%] object-cover shadow-xl shadow-primary-100"
              />

              <div className="absolute -bottom-4 right-4 rounded-2xl border border-primary-100 bg-white px-5 py-3 shadow-lg">
                <span className="flex items-center gap-2 text-sm font-bold text-primary-600">
                  <PawPrint className="h-4 w-4" />
                  {t('public.footer')}
                </span>
              </div>
            </div>

            {/* Welcome Text */}
            <div className="pawzo-reveal pawzo-reveal-right">

              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-primary-600">
                {t('public.welcomeTagline')}
              </p>

              <h3 className="max-w-xl text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
                {t('public.welcomeHeading')}
              </h3>

              <p className="mt-6 text-base leading-8 text-slate-600">
                {t('public.welcomeParagraphOne')}
              </p>

              <p className="mt-4 text-base leading-8 text-slate-600">
                {t('public.welcomeParagraphTwo')}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">

                {['welcomePointCare', 'welcomePointDiscovery', 'welcomePointConnections', 'welcomePointCommunity'].map((pointKey) => (

                  <div key={pointKey} className="flex items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-600">
                      <Heart className="h-3.5 w-3.5" />
                    </span>

                    <span className="text-sm font-semibold text-slate-700">
                      {t(`public.${pointKey}`)}
                    </span>
                  </div>

                ))}

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 03. FEATURES ========== */}
      <section className="relative overflow-hidden bg-[#f8f7fc] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

        <div className="pointer-events-none absolute left-0 top-0 h-56 w-56 rounded-full bg-primary-100/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-pink-100/40 blur-3xl" />

        <PawPrint className="pointer-events-none absolute right-[9%] top-14 h-12 w-12 text-primary-200/60" />

        <div className="relative mx-auto max-w-7xl">

          <div className="pawzo-reveal mb-12 text-center">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary-600">
              {t('public.featureEyebrow')}
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t('public.featureHeading')}
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-slate-500">
              {t('public.featureDescription')}
            </p>

          </div>

          {/* Existing Six Feature Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {features.map((f) => (

              <div
                key={f.title}
                className="pawzo-reveal pawzo-feature-card rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft"
              >
                <f.icon className="h-6 w-6 text-primary-600" />

                <p className="mt-4 font-semibold text-slate-900">
                  {t(f.title)}
                </p>

                <p className="mt-1.5 text-sm text-slate-500">
                  {t(f.text)}
                </p>
              </div>

            ))}

          </div>
        </div>
      </section>

      {/* ========== 04. PET CARE ========== */}
      <section className="relative bg-white px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">

          <div className="pawzo-reveal pawzo-reveal-left order-2 lg:order-1">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary-600">
              {t('public.careEyebrow')}
            </p>

            <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              {t('public.careHeading')}
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              {t('public.careDescription')}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <div className="flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-700">
                <HeartPulse className="h-4 w-4" />
                {t('public.healthyPets')}
              </div>

              <div className="flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700">
                <Heart className="h-4 w-4" />
                {t('public.happyFamilies')}
              </div>

              <div className="flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                <ShieldCheck className="h-4 w-4" />
                {t('public.trustedCare')}
              </div>

            </div>
          </div>

          {/* Care Image */}
          <div className="pawzo-reveal pawzo-reveal-right relative order-1 lg:order-2">

            <div className="absolute -right-5 -top-5 h-44 w-44 rounded-full bg-[#ede7ff]" />

            <img
              src="/images/landing/pawzo-care.png"
              alt={t('public.careImageAlt')}
              loading="lazy"
              className="relative aspect-[5/4] w-full rounded-[3rem] object-cover shadow-xl shadow-primary-100"
            />

            <PawPrint className="absolute -bottom-5 -left-4 h-12 w-12 text-primary-300" />

          </div>

        </div>
      </section>

      {/* ========== 05. MARKETPLACE PREVIEWS ========== */}
      <div className="bg-[#f8f7fc] py-10">

        {[
          {
            title: t('public.latestProducts'),
            to: '/marketplace/products',
            items: products?.data?.slice(0, 4) || [],
            kind: 'product',
          },
          {
            title: t('public.petsLookingHome'),
            to: '/marketplace/pet-sales',
            items: sales?.data?.slice(0, 4) || [],
            kind: 'sale',
          },
        ].map((block) =>

          block.items.length ? (

            <section
              key={block.title}
              className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
            >

              <div className="pawzo-reveal mb-6 flex items-end justify-between">

                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {block.title}
                </h2>

                <Link
                  to={block.to}
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  {t('public.viewAll')}
                </Link>

              </div>

              <div className="pawzo-listing-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {block.items.map((item) =>

                  block.kind === 'product' ? (

                    <ListingCard
                      key={item.id}
                      to={`/marketplace/products/${item.id}`}
                      image={storageUrl(item.photos?.[0])}
                      title={item.name}
                      subtitle={item.category?.name}
                      meta={
                        <p className="text-base font-bold text-slate-900">
                          {formatMoney(item.price)}
                        </p>
                      }
                    />

                  ) : (

                    <ListingCard
                      key={item.id}
                      to={`/marketplace/pet-sales/${item.id}`}
                      image={storageUrl(item.photos?.[0])}
                      title={`${item.breed || titleCase(item.pet_type)}`}
                      subtitle={[
                        titleCase(item.pet_type),
                        item.age,
                        titleCase(item.gender),
                      ].filter(Boolean).join(' Â· ')}
                      location={item.city}
                      meta={
                        <p className="text-base font-bold text-slate-900">
                          {formatMoney(item.price)}
                        </p>
                      }
                    />

                  )

                )}

              </div>

            </section>

          ) : null

        )}

      </div>

      {/* ========== 06. FINAL CTA ========== */}
      <section className="relative overflow-hidden bg-white px-4 pb-20 pt-16 sm:px-6 lg:px-8">

        <PawPrint className="pointer-events-none absolute right-[7%] top-5 h-14 w-14 text-primary-100" />

        <div className="mx-auto max-w-7xl">

          <div className="pawzo-reveal pawzo-cta flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 px-8 py-10 text-white sm:flex-row sm:items-center">

            <div>
              <h3 className="text-2xl font-bold">
                {t('public.ctaHeading')}
              </h3>

              <p className="mt-1 text-slate-300">
                {t('public.ctaDescription')}
              </p>
            </div>

            <Button
              as={Link}
              to="/register"
              size="lg"
              className="bg-white !text-slate-900 hover:bg-slate-100"
            >
              {t('common.createAccount')}
            </Button>

          </div>

        </div>

      </section>

      <div className="pb-5 text-center text-xs text-slate-400">
        {t('public.madeBy')}
      </div>

    </div>
  );
}
