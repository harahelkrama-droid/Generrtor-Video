"use client";

interface StepDef {
  id: string;
  label: string;
  hint: string;
}

interface Props {
  steps: StepDef[];
  current: number;
  reached: number; // passo máximo alcançado
  onSelect: (i: number) => void;
}

export default function Stepper({ steps, current, reached, onSelect }: Props) {
  return (
    <div className="glass p-4">
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const reachable = i <= reached;
          return (
            <button
              key={s.id}
              type="button"
              disabled={!reachable}
              onClick={() => reachable && onSelect(i)}
              className={`group flex shrink-0 items-center gap-2 rounded-xl px-2 py-1.5 transition ${
                active
                  ? "bg-violet-600/20 ring-1 ring-violet-400/50"
                  : reachable
                    ? "hover:bg-white/5"
                    : "opacity-30"
              }`}
              title={s.hint}
            >
              <span
                className={`step-dot ${
                  active
                    ? "border-violet-400 bg-violet-600 text-white"
                    : done
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-white/20 bg-white/5 text-slate-400"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="hidden text-xs font-semibold sm:block">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
