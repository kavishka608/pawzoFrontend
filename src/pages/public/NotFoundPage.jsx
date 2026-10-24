import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4">
      <div className="text-center">
        <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-primary-50 text-primary-600">
          <Compass className="h-8 w-8" />
        </span>
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-primary-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">This page wandered off</h1>
        <p className="mt-2 text-slate-500">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <Button as={Link} to="/" className="mt-6">
          Back home
        </Button>
      </div>
    </div>
  );
}
