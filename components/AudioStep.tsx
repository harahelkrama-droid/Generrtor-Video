"use client";

import type { AnalysisResult } from "@/lib/types";
import SceneAudio from "./SceneAudio";

interface Props {
  analysis: AnalysisResult;
  voiceId?: string;
}

export default function AudioStep({ analysis, voiceId }: Props) {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">3. Áudio (gerando)</h2>
        <p className="mt-1 text-sm text-slate-400">
          A narração de cada cena é gerada com voz e a trilha instrumental é
          sintetizada. Ouça abaixo e confirme o áudio antes de aprovar.
        </p>
      </div>

      <div className="space-y-3">
        {analysis.scenes.map((scene) => (
          <div key={scene.id} className="glass p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="step-dot border-emerald-400/50 bg-emerald-500/15 text-emerald-200">
                  {scene.index + 1}
                </span>
                <span className="font-semibold">{scene.title}</span>
              </div>
              <span className="chip">{scene.duration}s</span>
            </div>
            <p className="mb-3 text-[13px] italic text-slate-400">“{scene.narration}”</p>
            <SceneAudio scene={scene} voiceId={voiceId} />
          </div>
        ))}
      </div>
    </div>
  );
}
