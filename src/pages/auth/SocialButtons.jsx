import { useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useTranslation } from 'react-i18next';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
  </svg>
);
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
    <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
  </svg>
);

/** Starts the OAuth flow: backend returns a provider URL (with state) to redirect to. */
export function SocialButtons() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(null);
  const go = async (provider) => {
    setBusy(provider);
    try {
      const { redirect_url: url } = await authService.socialRedirect(provider);
      window.location.assign(url);
    } catch (err) {
      toast.error(getErrorMessage(err, t('auth.socialUnavailable')));
      setBusy(null);
    }
  };
  const cls =
    'flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60';
  return (
    <div>
      <div className="my-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> {t('auth.continueWith')} <span className="h-px flex-1 bg-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button className={cls} onClick={() => go('google')} disabled={Boolean(busy)}>
          <GoogleIcon /> {busy === 'google' ? 'Redirecting…' : 'Google'}
        </button>
        <button className={cls} onClick={() => go('facebook')} disabled={Boolean(busy)}>
          <FacebookIcon /> {busy === 'facebook' ? 'Redirecting…' : 'Facebook'}
        </button>
      </div>
    </div>
  );
}
