import { cx } from '../../lib/format.js';

const tones = {
  active: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/20',
  paid: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/20',
  completed: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/20',
  unread: 'bg-orange-500/15 text-orange-200 border-orange-400/20',
  expired: 'bg-red-500/15 text-red-200 border-red-400/20',
  unpaid: 'bg-red-500/15 text-red-200 border-red-400/20',
  inactive: 'bg-zinc-500/15 text-zinc-300 border-zinc-400/20',
  frozen: 'bg-sky-500/15 text-sky-200 border-sky-400/20',
  archived: 'bg-zinc-500/15 text-zinc-300 border-zinc-400/20',
  read: 'bg-zinc-500/15 text-zinc-300 border-zinc-400/20',
  default: 'bg-zinc-800 text-zinc-200 border-white/10'
};

export function Badge({ children, tone, className }) {
  return (
    <span className={cx('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize', tones[tone] || tones.default, className)}>
      {children}
    </span>
  );
}
