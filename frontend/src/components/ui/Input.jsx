import { cx } from '../../lib/format.js';

export function Input({ label, className, error, ...props }) {
  return (
    <label className="block space-y-2">
      {label && <span className="text-sm font-medium text-zinc-300">{label}</span>}
      <input
        className={cx(
          'focus-ring h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-sm text-zinc-100 placeholder:text-zinc-500',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-300">{error}</span>}
    </label>
  );
}

export function Textarea({ label, className, ...props }) {
  return (
    <label className="block space-y-2">
      {label && <span className="text-sm font-medium text-zinc-300">{label}</span>}
      <textarea
        className={cx(
          'focus-ring min-h-28 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 py-3 text-sm text-zinc-100 placeholder:text-zinc-500',
          className
        )}
        {...props}
      />
    </label>
  );
}

export function Select({ label, className, children, ...props }) {
  return (
    <label className="block space-y-2">
      {label && <span className="text-sm font-medium text-zinc-300">{label}</span>}
      <select
        className={cx(
          'focus-ring h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-sm text-zinc-100',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
