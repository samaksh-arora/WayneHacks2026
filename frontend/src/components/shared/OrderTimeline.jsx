const TIMELINE_STEPS = [
  { key: "scheduled", label: "Scheduled", emoji: "📅" },
  { key: "picked_up", label: "Picked Up", emoji: "🚗" },
  { key: "at_laundromat", label: "Cleaning", emoji: "🫧" },
  { key: "out_for_delivery", label: "Ready", emoji: "✨" },
  { key: "delivered", label: "Delivered", emoji: "🏠" },
];

function getStepIndex(status) {
  return TIMELINE_STEPS.findIndex((s) => s.key === status);
}

export default function OrderTimeline({ currentStatus }) {
  const currentIdx = getStepIndex(currentStatus);

  return (
    <div className="flex items-start justify-between">
      {TIMELINE_STEPS.map((step, i) => {
        const isDone = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isPending = i > currentIdx;
        const isLast = i === TIMELINE_STEPS.length - 1;

        return (
          <div key={step.key} className="flex items-center flex-1">
            {/* Step node */}
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all
                  ${isCurrent
                    ? "bg-blue-500 ring-4 ring-blue-100 dark:ring-blue-900/40 shadow-md"
                    : isDone
                    ? "bg-blue-100 dark:bg-blue-900/30"
                    : "bg-gray-100 dark:bg-gray-800"
                  }`}
              >
                <span className={isPending ? "opacity-30" : ""}>{step.emoji}</span>
              </div>
              <span
                className={`text-xs font-medium text-center leading-tight
                  ${isCurrent
                    ? "text-gray-900 dark:text-gray-50 font-bold"
                    : isDone
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-400 dark:text-gray-600"
                  }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {!isLast && (
              <div
                className={`flex-1 h-0.5 mx-1 mb-6 rounded-full transition-colors
                  ${isDone || isCurrent ? "bg-blue-400 dark:bg-blue-600" : "bg-gray-200 dark:bg-gray-700"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
