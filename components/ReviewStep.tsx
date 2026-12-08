"use client";

import type { AnalysisResult } from "@/lib/types";

interface Props {
  analysis: AnalysisResult;
  imagesApproved: boolean;
  audioApproved: boolean;
  setImagesApproved: (v: boolean) => void;
  setAudioApproved: (v: boolean) => void;
}

export default function ReviewStep({
  analysis,
  imagesApproved,
  audioApproved,
  setImagesApproved,
  setAudioApproved,
}: Props) {
  const allApproved = imagesApproved && audioApproved;

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass p-4">
        <h2 className="text-lg font-bold">4. Revisão e aprovação</h2>
        <p className="mt-1 text-sm text-slate-400">
          Confira os resultados antes da montagem. Marque as duas etapas como
          aprovadas para liberar a criação do vídeo.
        </p>
        {analysis.cast.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">
              Personagens do roteiro (mantidos fielmente nas imagens)
            </p>
            <div className="flex flex-wrap gap-2">
              {analysis.cast.map((c) => (
                <span key={c} className="chip text-[11px] border-violet-400/30 bg-violet-500/10 text-violet-100">
                  🧑 {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div
          className={`glass p-5 transition ${
            imagesApproved ? "ring-1 ring-emerald-400/60" : ""
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">✅ Imagens animadas</h3>
            <span className={`chip ${imagesApproved ? "text-emerald-200" : ""}`}>
              {imagesApproved ? "Aprovadas" : "Aguardando"}
            </span>
          </div>
          <ul className="mb-4 space-y-1 text-sm text-slate-300">
            {analysis.scenes.map((s) => (
              <li key={s.id}>
                <span className="mr-2 text-violet-300">{s.index + 1}.</span>
                {s.title} — {s.duration}s
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={imagesApproved ? "btn-danger" : "btn-primary"}
            onClick={() => setImagesApproved(!imagesApproved)}
          >
            {imagesApproved ? "Reprovar imagens" : "Aprovar imagens"}
          </button>
        </div>

        <div
          className={`glass p-5 transition ${
            audioApproved ? "ring-1 ring-emerald-400/60" : ""
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">🔊 Áudio</h3>
            <span className={`chip ${audioApproved ? "text-emerald-200" : ""}`}>
              {audioApproved ? "Aprovado" : "Aguardando"}
            </span>
          </div>
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            Narração por voz em cada cena + trilha instrumental sintetizada,
            já ouvida na etapa anterior.
          </p>
          <button
            type="button"
            className={audioApproved ? "btn-danger" : "btn-primary"}
            onClick={() => setAudioApproved(!audioApproved)}
          >
            {audioApproved ? "Reprovar áudio" : "Aprovar áudio"}
          </button>
        </div>
      </div>

      <div
        className={`glass p-4 ${
          allApproved ? "border-emerald-400/40 bg-emerald-500/[0.06]" : ""
        }`}
      >
        <p className="text-sm">
          {allApproved
            ? "✅ Imagem e áudio aprovados. O vídeo será montado no próximo passo."
            : "Aprove as imagens e o áudio para liberar a montagem do vídeo."}
        </p>
      </div>
    </div>
  );
}
