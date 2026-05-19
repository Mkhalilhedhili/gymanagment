export function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="glass-panel rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-400">{label}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
        </div>
        {Icon && (
          <div className="rounded-xl border border-orange-400/20 bg-orange-500/10 p-3 text-ember">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {hint && <p className="mt-3 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
