"use client";

import type { AnalysisResult, Variant } from "@/lib/types";

interface Props {
  analysis: AnalysisResult;
  variants: Variant[];
  selectedId: string;
  setSelectedId: (id: string) => void;
  approved: boolean;
  setApproved: (v: boolean) => void;
}

export default function ViewStep({
  analysis,
  variants,
  selectedId,
  setSelectedId,
  approved,
  setApproved,
}: Props) {
  const v = variants.find((x) => x.id === selectedId) ?? variants[0] ?? null;

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">7. Liberar para visualizar e aprovar</h2>
        <p className="mt-1 text-sm text-slate-400">
          Veja o vídeo final com a capa, a legenda e as hashtags. Se estiver
          bom, aprove para liberar a publicação.
        </p>
      </div>

      {!v ? (
        <div className="glass p-6 text-center text-sm text-slate-400">
          Nenhum vídeo gerado. Volte ao passo de montagem.
        </div>
      ) : (
        <>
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

          <div className="glass p-5">
            <div className="mx-auto w-fit overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl">
              <video
                key={v.videoUrl}
                controls
                poster={v.cover}
                src={v.videoUrl}
                playsInline
                style={{
                  width: v.orientation === "vertical" ? 300 : 720,
                  aspectRatio: v.orientation === "vertical" ? "9 / 16" : "16 / 9",
                }}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{v.label}</p>
                <p className="text-xs text-slate-400">
                  {v.duration}s · {analysis.title}
                </p>
              </div>
              <span className={`chip ${approved ? "text-emerald-200" : ""}`}>
                {approved ? "✅ Aprovado" : "Aguardando aprovação"}
              </span>
            </div>

            <div className="mt-4">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                Hashtags
              </p>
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

          <div className="flex justify-center">
            <button
              type="button"
              className={approved ? "btn-danger" : "btn-primary"}
              onClick={() => setApproved(!approved)}
            >
              {approved ? "Reprovar vídeo" : "✅ Aprovar e liberar para publicação"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
