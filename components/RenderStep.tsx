"use client";

import type { AnalysisResult, Platform, Variant, VideoFormat } from "@/lib/types";

interface Props {
  analysis: AnalysisResult;
  variants: Variant[];
  progress: Record<string, number>;
  stage: Record<string, string>;
  rendering: boolean;
  onRender: (platform: Platform, format: VideoFormat) => void;
  onRenderAll: () => void;
  onDownload: (v: Variant) => void;
}

interface VariantDef {
  platform: Platform;
  format: VideoFormat;
  label: string;
  hint: string;
}

const DEFS: VariantDef[] = [
  {
    platform: "instagram",
    format: "short",
    label: "Instagram Reels (curto 9:16)",
    hint: "1 curto para o Instagram",
  },
  {
    platform: "youtube",
    format: "short",
    label: "YouTube Shorts (curto 9:16)",
    hint: "1 curto para o YouTube",
  },
  {
    platform: "youtube",
    format: "long",
    label: "YouTube (longo 16:9)",
    hint: "1 longo para o YouTube",
  },
];

function keyOf(platform: Platform, format: VideoFormat) {
  return `${platform}-${format}`;
}

export default function RenderStep({
  analysis,
  variants,
  progress,
  stage,
  rendering,
  onRender,
  onRenderAll,
  onDownload,
}: Props) {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">5. Montar os vídeos</h2>
        <p className="mt-1 text-sm text-slate-400">
          O vídeo é composto cena a cena: animação do canvas + áudio + legenda
          gravados em tempo real. Sempre são gerados os três formatos abaixo.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">📱 Instagram — curto</span>
          <span className="chip">▶️ YouTube — curto</span>
          <span className="chip">🎬 YouTube — longo</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {DEFS.map((d) => {
          const k = keyOf(d.platform, d.format);
          const v = variants.find((x) => keyOf(x.platform, x.format) === k);
          const p = progress[k] ?? 0;
          const st = stage[k] ?? "";
          const done = v && !rendering;
          return (
            <div key={k} className="glass flex flex-col p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold">{d.label}</h3>
                {v ? (
                  <span className="chip border-emerald-400/40 bg-emerald-500/15 text-emerald-200">
                    pronto
                  </span>
                ) : p > 0 ? (
                  <span className="chip text-amber-200">gravando</span>
                ) : (
                  <span className="chip">pendente</span>
                )}
              </div>

              {v ? (
                <div className="space-y-3">
                  {/* esconde o player grande aqui; o player completo está no passo 7 */}
                  {v.cover && (
                    <img
                      src={v.cover}
                      alt="capa"
                      className="w-full rounded-lg border border-white/10"
                      style={{ aspectRatio: v.orientation === "vertical" ? "9 / 16" : "16 / 9" }}
                    />
                  )}
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{v.duration}s · {v.orientation === "vertical" ? "9:16" : "16:9"}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn-primary flex-1 text-xs"
                      onClick={() => onDownload(v)}
                    >
                      ⬇ Baixar vídeo
                    </button>
                    <a
                      href={v.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost text-xs"
                    >
                      ▶ Abrir
                    </a>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-center gap-3">
                  {p > 0 && (
                    <div className="space-y-1">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all"
                          style={{ width: `${Math.round(p * 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-400">
                        {st || `${Math.round(p * 100)}%`}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    disabled={rendering}
                    onClick={() => onRender(d.platform, d.format)}
                  >
                    {p > 0 ? "Continuar" : "Gerar"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          className="btn-primary"
          onClick={onRenderAll}
          disabled={rendering}
        >
          {rendering ? "Gerando vídeos…" : "▶ Gerar todos os 3 vídeos"}
        </button>
      </div>
      <p className="text-xs text-slate-500">
        {analysis.totalDuration}s de conteúdo. A gravação é em tempo real —
        aguarde até o fim do progresso de cada vídeo.
      </p>
    </div>
  );
}
