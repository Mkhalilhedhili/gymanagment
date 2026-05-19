import { cx } from '../../lib/format.js';

export function Card({ children, className }) {
  return <section className={cx('glass-panel rounded-xl p-5 animate-fade-in', className)}>{children}</section>;
}

export function CardTitle({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
