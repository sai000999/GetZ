export function EmptyState({ title, body }) {
  return (
    <div className="rounded-[24px] border border-dashed border-white/10 bg-panel/70 p-6 text-center shadow-card">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}
