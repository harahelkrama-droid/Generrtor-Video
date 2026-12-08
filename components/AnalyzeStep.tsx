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
        </div>
        <h2 className="text-xl font-bold">{analysis.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{analysis.summary}</p>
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
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{s.title}</span>
                  <span className="text-xs text-slate-400">{s.duration}s</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {s.visualPrompt}
                </p>
                <p className="mt-1 line-clamp-2 text-[13px] text-slate-300">
                  {s.narration}
                </p>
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
