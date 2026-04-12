const STATUS_LABELS = {
  scheduled: "Scheduled",
  picked_up: "Picked Up",
  at_laundromat: "Cleaning",
  out_for_delivery: "Ready",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_CLASSES = {
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  picked_up: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
  at_laundromat: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  out_for_delivery: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] ?? status;
  const classes = STATUS_CLASSES[status] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
}
