export function AuthHeading({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-bold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
    </div>
  );
}
