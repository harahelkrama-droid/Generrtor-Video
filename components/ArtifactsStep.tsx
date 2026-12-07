"use client";

import type { AnalysisResult, Variant } from "@/lib/types";

interface Props {
  analysis: AnalysisResult;
  variants: Variant[];
  selectedId: string;
  setSelectedId: (id: string) => void;
}

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ArtifactsStep({
  analysis,
  variants,
  selectedId,
  setSelectedId,
}: Props) {
  const v =
    variants.find((x) => x.id === selectedId) ?? variants[0] ?? null;

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">6. Capa, legenda e hashtags</h2>
        <p className="mt-1 text-sm text-slate-400">
          A capa, a legenda no tempo certo e as hashtags são geradas junto com
          cada vídeo. Escolha uma versão para visualizar as artes.
        </p>
      </div>

      {!v ? (
        <div className="glass p-6 text-center text-sm text-slate-400">
          Gere os vídeos no passo anterior para ver as artes.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          {/* seletor de variante */}
          <div className="glass p-4 lg:col-span-5">
            <div className="flex flex-wrap gap-2">
              {variants.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setSelectedId(x.id)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    x.id === v.id
                      ? "border-violet-400 bg-violet-600/20 text-violet-100"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>

          {/* capa */}
          <div className="glass p-4 lg:col-span-3">
            <h3 className="mb-3 font-bold">🖼️ Capa</h3>
            <div className="mx-auto w-fit">
              <img
                src={v.cover}
                alt={`capa de ${v.label}`}
                className="rounded-xl border border-white/10 shadow-xl"
                style={{
                  aspectRatio: v.orientation === "vertical" ? "9 / 16" : "16 / 9",
                  width: v.orientation === "vertical" ? 240 : 420,
                }}
              />
            </div>
            <a
              href={v.cover}
              download={`capa-${v.platform}-${v.format}.png`}
              className="btn-ghost mt-3 w-full text-xs"
            >
              ⬇ Baixar capa
            </a>
          </div>

          {/* legenda + hashtags */}
          <div className="space-y-4 lg:col-span-2">
            <div className="glass p-4">
              <h3 className="mb-3 font-bold">💬 Legenda no tempo</h3>
              <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {v.captions.map((c, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-white/10 bg-white/[0.03] p-2"
                  >
                    <span className="mr-2 font-mono text-[11px] text-violet-300">
                      {fmt(c.start)}
                    </span>
                    <span className="text-[13px] text-slate-200">{c.text}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn-ghost mt-3 w-full text-xs"
                onClick={() => {
                  const vtt = [
                    "WEBVTT",
                    "",
                    ...v.captions.map(
                      (c) =>
                        `${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}`
                    ),
                  ].join("\n");
                  const blob = new Blob([vtt], { type: "text/vtt" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `legenda-${v.platform}-${v.format}.vtt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                ⬇ Baixar legenda (.vtt)
              </button>
            </div>

            <div className="glass p-4">
              <h3 className="mb-3 font-bold">#️⃣ Hashtags</h3>
              <div className="flex flex-wrap gap-1.5">
                {(v.platform === "instagram"
                  ? analysis.hashtags.instagram
                  : analysis.hashtags.youtube
                ).map((h) => (
                  <span key={h} className="chip text-[11px]">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
