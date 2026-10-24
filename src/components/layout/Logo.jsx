import { Link } from 'react-router-dom';
import logo from '@/assets/logo.svg';

export function Logo({ to = '/', compact = false, className = '' }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 ${className}`}>
      <img src={logo} alt="" className="h-9 w-9 rounded-xl shadow-sm shadow-primary-600/30" />
      {!compact && (
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          paw<span className="text-primary-600">zo</span>
        </span>
      )}
    </Link>
  );
}
