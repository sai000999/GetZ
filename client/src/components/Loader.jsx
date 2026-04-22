export function Loader({ label = "Loading" }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-panel/80 p-5 shadow-card">
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-neon" />
        {label}
      </div>
    </div>
  );
}
