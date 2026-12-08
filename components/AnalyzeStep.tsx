"use client";

import type { AnalysisResult } from "@/lib/types";

interface Props {
  analysis: AnalysisResult;
}

export default function AnalyzeStep({ analysis }: Props) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="glass p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="chip border-violet-400/40 bg-violet-500/15 text-violet-200">
            IA — análise concluída
          </span>
          <span className="chip">{analysis.scenes.length} cenas</span>
          <span className="chip">{analysis.totalDuration}s de duração</span>
          <span className="chip">{analysis.sourceFormat === "structured" ? "roteiro estruturado" : "roteiro livre"}</span>
        </div>
        <h2 className="text-xl font-bold">{analysis.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{analysis.summary}</p>

        {analysis.scenario && (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[13px] text-slate-400">
              <span className="font-semibold text-slate-300">Cenário: </span>
              {analysis.scenario}
            </p>
          </div>
        )}
        {analysis.estimatedDuration && (
          <p className="mt-2 text-xs text-slate-400">
            Duração estimada no roteiro: <span className="font-semibold">{analysis.estimatedDuration}</span>
          </p>
        )}

        {analysis.cast.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              Personagens citados no roteiro (imagens geradas com fidelidade)
            </p>
            <div className="flex flex-wrap gap-2">
              {analysis.cast.map((c) => (
                <span key={c} className="chip border-violet-400/30 bg-violet-500/10 text-violet-100">
                  🧑 {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {Object.keys(analysis.pronunciations ?? {}).length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              Pronúncia da voz (para o áudio da narração)
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(analysis.pronunciations).map(([name, pron]) => (
                <span key={name} className="chip border-emerald-400/30 bg-emerald-500/10 text-emerald-100">
                  🔊 {name} → {pron}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">Tom: {analysis.tone}</span>
          <span className="chip">Público: {analysis.audience}</span>
        </div>
      </div>

      <div className="glass p-5">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">
          Cena a cena (estrutura gerada)
        </h3>
        <ol className="space-y-2">
          {analysis.scenes.map((s) => (
            <li
              key={s.id}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
            >
              <span className="step-dot border-violet-400/50 bg-violet-500/15 text-violet-200">
                {s.index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{s.title}</span>
                  {s.timeRange && (
                    <span className="font-mono text-[11px] text-slate-400">
                      [{s.timeRange}]
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{s.duration}s</span>
                </div>

                {s.characters.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {s.characters.map((c) => (
                      <span key={c} className="chip text-[11px] border-violet-400/20 bg-violet-500/8">
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                  🎬 {s.visualPrompt}
                </p>
                <p className="mt-1 line-clamp-2 text-[13px] text-slate-300">
                  🗣️ {s.narration}
                </p>

                {(s.soundEffects || s.onScreenText) && (
                  <div className="mt-1.5 flex flex-wrap gap-2 text-[11px]">
                    {s.soundEffects && (
                      <span className="chip">🔊 {s.soundEffects}</span>
                    )}
                    {s.onScreenText && (
                      <span className="chip">🖥️ {s.onScreenText}</span>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {analysis.keywords.length > 0 && (
        <div className="glass p-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">
            Palavras-chave extraídas
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.keywords.map((k) => (
              <span key={k} className="chip">
                #{k}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
