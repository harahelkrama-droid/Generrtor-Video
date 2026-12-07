"use client";

import type { ScheduleEntry, Variant } from "@/lib/types";
import {
  bestSchedule,
  createSchedule,
  dayLabel,
  formatDateTime,
} from "@/lib/publish";

interface Props {
  variants: Variant[];
  approved: boolean;
  schedules: ScheduleEntry[];
  day: number;
  setDay: (d: number) => void;
  onSchedule: () => void;
  onReset: () => void;
}

const DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function PublishStep({
  variants,
  approved,
  schedules,
  day,
  setDay,
  onSchedule,
  onReset,
}: Props) {
  const today = new Date().getDay();

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">8. Agendar publicação</h2>
        <p className="mt-1 text-sm text-slate-400">
          Escolha o dia e confirme: cada vídeo será publicado no melhor horário
          do dia da semana para cada plataforma, maximizando a visualização.
        </p>
      </div>

      {!approved ? (
        <div className="glass border-amber-400/40 bg-amber-500/[0.06] p-6 text-center">
          <p className="text-sm text-amber-200">
            🔒 Aprove o vídeo no passo anterior para liberar a publicação.
          </p>
        </div>
      ) : (
        <>
          <div className="glass p-5">
            <label className="mb-3 block text-sm font-semibold text-slate-300">
              Dia da semana
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    d === day
                      ? "border-violet-400 bg-violet-600/20 text-violet-100"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {dayLabel(d)}
                  {d === today && " · hoje"}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {variants.map((v) => {
                const best = bestSchedule(v.platform, v.format, day);
                return (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
                  >
                    <span className="font-medium">{v.label}</span>
                    <span className="text-slate-400">
                      melhor horário:{" "}
                      <span className="font-semibold text-emerald-300">
                        {String(best.hour).padStart(2, "0")}:00
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={onSchedule}>
                📅 Agendar publicação
              </button>
              <button type="button" className="btn-ghost" onClick={onReset}>
                Reiniciar fluxo
              </button>
            </div>
          </div>

          {schedules.length > 0 && (
            <div className="glass p-5">
              <h3 className="mb-3 font-bold">✅ Publicações agendadas</h3>
              <ul className="space-y-3">
                {schedules.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${
                        s.platform === "instagram"
                          ? "bg-gradient-to-br from-fuchsia-600 to-rose-500"
                          : "bg-gradient-to-br from-red-600 to-rose-800"
                      }`}
                    >
                      {s.platform === "instagram" ? "📷" : "▶️"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{s.label}</p>
                      <p className="text-xs text-slate-400">
                        {formatDateTime(s.scheduledAt)}
                      </p>
                      <p className="text-[11px] text-emerald-300/80">
                        {s.bestWindow}
                      </p>
                    </div>
                    <span className="chip border-emerald-400/40 bg-emerald-500/15 text-emerald-200">
                      {s.status === "scheduled" ? "Agendado" : "Pendente"}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-xs leading-relaxed text-slate-400">
                  Os vídeos estão liberados e agendados. Para publicar de fato
                  nas contas, conecte o Instagram e o YouTube abaixo (a
                  conexão usa credenciais de cada plataforma).
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn-ghost text-xs" disabled>
                    📷 Conectar Instagram
                  </button>
                  <button type="button" className="btn-ghost text-xs" disabled>
                    ▶️ Conectar YouTube
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
