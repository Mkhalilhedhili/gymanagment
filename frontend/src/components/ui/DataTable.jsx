import { Loader2 } from 'lucide-react';
import { cx } from '../../lib/format.js';

export function DataTable({ columns, data = [], loading, empty = 'No records found' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-zinc-950/80">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className={cx('px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-400', column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 bg-zinc-900/30">
            {loading && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-zinc-400">
                  <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-ember" />
                  Loading records
                </td>
              </tr>
            )}
            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-zinc-500">
                  {empty}
                </td>
              </tr>
            )}
            {!loading &&
              data.map((row) => (
                <tr key={row.id} className="transition hover:bg-white/[0.03]">
                  {columns.map((column) => (
                    <td key={column.key} className={cx('whitespace-nowrap px-4 py-3 text-sm text-zinc-200', column.className)}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
