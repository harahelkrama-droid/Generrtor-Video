"use client";

import type { AnalysisResult } from "@/lib/types";
import SceneCanvas from "./SceneCanvas";

interface Props {
  analysis: AnalysisResult;
}

export default function ImagesStep({ analysis }: Props) {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">2. Imagens animadas (gerando)</h2>
        <p className="mt-1 text-sm text-slate-400">
          Cada cena recebeu uma imagem gerada e em movimento — gradientes, formas
          cinéticas e glow. O preview abaixo é a animação real que vai no vídeo.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {analysis.scenes.map((scene) => (
          <div key={scene.id} className="glass p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="step-dot border-violet-400/50 bg-violet-500/15 text-violet-200">
                  {scene.index + 1}
                </span>
                <span className="font-semibold">{scene.title}</span>
              </div>
              <span className="chip">{scene.duration}s</span>
            </div>
            <SceneCanvas
              scene={scene}
              caption={scene.narration.slice(0, 80)}
              className="w-full"
            />
            <p className="mt-3 line-clamp-2 text-xs text-slate-400">{scene.visualPrompt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
