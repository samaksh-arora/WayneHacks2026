import { WashingMachine, Wind } from "lucide-react";

/**
 * Machine status panel, PROTOTYPE.
 * Every value below is made up and fixed. No sensor exists and nothing is measured.
 * It shows what a shop could see if a clip-on sensor were built later (deck slide 5, Phase 3).
 */
const DEMO_MACHINES = [
  { id: "W1", kind: "washer", state: "running", minutesLeft: 18 },
  { id: "W2", kind: "washer", state: "done" },
  { id: "W3", kind: "washer", state: "idle" },
  { id: "W4", kind: "washer", state: "running", minutesLeft: 6 },
  { id: "W5", kind: "washer", state: "out_of_order" },
  { id: "W6", kind: "washer", state: "idle" },
  { id: "D1", kind: "dryer", state: "running", minutesLeft: 32 },
  { id: "D2", kind: "dryer", state: "done" },
  { id: "D3", kind: "dryer", state: "idle" },
  { id: "D4", kind: "dryer", state: "running", minutesLeft: 12 },
];

const STATE_STYLE = {
  running: { label: "Running", classes: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  done: { label: "Done, unload", classes: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  idle: { label: "Free", classes: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  out_of_order: { label: "Out of order", classes: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

function MachineTile({ machine }) {
  const style = STATE_STYLE[machine.state];
  const Icon = machine.kind === "washer" ? WashingMachine : Wind;
  return (
    <div className="card-bordered p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={18} className="text-gray-400 dark:text-gray-500" />
          <p className="font-semibold text-gray-900 dark:text-gray-100">{machine.id}</p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
          Demo
        </span>
      </div>
      <span className={`self-start text-xs font-semibold px-2.5 py-1 rounded-full ${style.classes}`}>
        {style.label}
      </span>
      <p className="text-sm text-gray-500 dark:text-gray-400 h-5">
        {machine.state === "running" ? `${machine.minutesLeft} min left` : ""}
      </p>
    </div>
  );
}

export default function PartnerMachines() {
  const washers = DEMO_MACHINES.filter((m) => m.kind === "washer");
  const dryers = DEMO_MACHINES.filter((m) => m.kind === "dryer");

  return (
    <div className="space-y-8 py-2">
      <div>
        <p className="text-xs text-blue-500 uppercase tracking-widest mb-1">Machines</p>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Machine status</h1>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/10 px-5 py-4">
        <p className="text-sm font-bold text-amber-900 dark:text-amber-300">Demo data, sensors not built</p>
        <p className="text-xs text-amber-800 dark:text-amber-400 mt-1">
          Every machine and number on this screen is made up. It shows what a shop with older
          machines could see if a low-cost clip-on sensor were built later. Nothing is measured.
        </p>
      </div>

      <section className="space-y-3">
        <p className="text-xs text-blue-500 uppercase tracking-widest">Washers (demo)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {washers.map((m) => (
            <MachineTile key={m.id} machine={m} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-xs text-blue-500 uppercase tracking-widest">Dryers (demo)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {dryers.map((m) => (
            <MachineTile key={m.id} machine={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
