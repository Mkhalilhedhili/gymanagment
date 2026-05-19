import { Loader2 } from 'lucide-react';
import { cx } from '../../lib/format.js';

const variants = {
  primary: 'bg-ember text-black hover:bg-orange-400',
  secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
  ghost: 'bg-transparent text-zinc-300 hover:bg-zinc-800',
  danger: 'bg-red-500/15 text-red-200 hover:bg-red-500/25 border border-red-400/20'
};

const sizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-base'
};

export function Button({ children, className, variant = 'primary', size = 'md', loading = false, ...props }) {
  return (
    <button
      className={cx(
        'focus-ring inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
