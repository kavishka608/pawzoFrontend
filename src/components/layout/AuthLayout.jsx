import { Outlet } from 'react-router-dom';
import { HeartPulse, SearchX, Store } from 'lucide-react';
import { Logo } from './Logo';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

/** Split-screen layout for sign-in / sign-up / OTP / reset screens. */
export function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1fr_minmax(0,560px)]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-500 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-indigo-300/20 blur-3xl" />
        <div className="relative">
          <Logo className="[&_span]:text-white [&_span_span]:text-indigo-200" />
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">{t('auth.authTagline')}</h2>
          <p className="mt-4 text-lg text-indigo-100">{t('auth.authDescription')}</p>
          <ul className="mt-8 space-y-3 text-sm font-medium text-indigo-50">
            <li className="flex items-center gap-3"><HeartPulse className="h-5 w-5" /> {t('auth.authFeatureHealth')}</li>
            <li className="flex items-center gap-3"><SearchX className="h-5 w-5" /> {t('auth.authFeatureLost')}</li>
            <li className="flex items-center gap-3"><Store className="h-5 w-5" /> {t('auth.authFeatureTrusted')}</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-5 flex justify-end"><LanguageSwitcher /></div>
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
