export default function StatsCard({ emoji, label, value, sub }) {
  return (
    <div className="card-bordered p-5">
      {emoji && <div className="text-2xl mb-2">{emoji}</div>}
      <p className="text-3xl font-bold text-gray-900 dark:text-gray-50">{value ?? "—"}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
      {sub && (
        <p className="text-xs text-gray-400 dark:text-gray-600 mt-0.5">{sub}</p>
      )}
    </div>
  );
}
