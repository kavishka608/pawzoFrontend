import { useState } from 'react';
import { cn } from './cn';
import { initials } from '@/utils/format';
import { storageUrl } from '@/services/apiClient';

const sizes = { xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-base', xl: 'h-24 w-24 text-2xl' };

export function Avatar({ src, name, size = 'md', className }) {
  const [broken, setBroken] = useState(false);
  const url = storageUrl(src);
  return url && !broken ? (
    <img src={url} alt={name || ''} onError={() => setBroken(true)} className={cn('shrink-0 rounded-full object-cover ring-2 ring-white', sizes[size], className)} />
  ) : (
    <span className={cn('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 font-bold text-white ring-2 ring-white', sizes[size], className)}>
      {initials(name)}
    </span>
  );
}
