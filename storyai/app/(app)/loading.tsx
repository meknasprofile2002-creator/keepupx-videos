export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" role="status" aria-label="Chargement">
      <div className="h-10 w-64 rounded-lg bg-panel" /><div className="h-28 rounded-xl bg-panel" /><div className="h-64 rounded-xl bg-panel" />
    </div>
  );
}
