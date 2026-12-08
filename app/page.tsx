"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AnalysisResult,
  AppSettings,
  Platform,
  ScheduleEntry,
  Variant,
  VideoFormat,
} from "@/lib/types";
import { buildVariant, makeCover, renderVideo } from "@/lib/videoRenderer";
import { createSchedule } from "@/lib/publish";
import { analyzeScriptLocal, improveScript } from "@/lib/aiEngine";
import { speakNarration, speakStop } from "@/lib/audioEngine";
import Stepper from "@/components/Stepper";
import ScriptStep from "@/components/ScriptStep";
import AnalyzeStep from "@/components/AnalyzeStep";
import ImagesStep from "@/components/ImagesStep";
import AudioStep from "@/components/AudioStep";
import ReviewStep from "@/components/ReviewStep";
import RenderStep from "@/components/RenderStep";
import ArtifactsStep from "@/components/ArtifactsStep";
import ViewStep from "@/components/ViewStep";
import PublishStep from "@/components/PublishStep";

const STEPS = [
  { id: "roteiro", label: "Roteiro", hint: "O roteiro do vídeo" },
  { id: "analise", label: "Análise IA", hint: "A IA analisa o roteiro" },
  { id: "imagens", label: "Imagens", hint: "Imagens animadas" },
  { id: "audio", label: "Áudio", hint: "Narração e trilha" },
  { id: "revisao", label: "Revisão", hint: "Aprovar imagem e áudio" },
  { id: "montagem", label: "Montar vídeo", hint: "Compor o vídeo animado" },
  { id: "artes", label: "Capa/Legenda", hint: "Capa, legenda, hashtags" },
  { id: "visualizar", label: "Visualizar", hint: "Liberar e aprovar" },
  { id: "publicar", label: "Publicar", hint: "Agendar publicação" },
];

const DEFAULT_SETTINGS: AppSettings = {
  tone: "envolvente",
  audience: "",
  pacing: "normal",
  narrationVoice: "",
  musicInVideo: true,
  platforms: { instagram: true, youtube: true },
};

export default function Home() {
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);

  const [script, setScript] = useState("");
  const [improving, setImproving] = useState(false);
  const [improveChanges, setImproveChanges] = useState<string[]>([]);
  const [showImproved, setShowImproved] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");

  const [imagesApproved, setImagesApproved] = useState(false);
  const [audioApproved, setAudioApproved] = useState(false);
  const [videoApproved, setVideoApproved] = useState(false);

  const [variants, setVariants] = useState<Variant[]>([]);
  const [renderProgress, setRenderProgress] = useState<Record<string, number>>({});
  const [renderStage, setRenderStage] = useState<Record<string, string>>({});
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const [selectedId, setSelectedId] = useState("");
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [publishDay, setPublishDay] = useState(new Date().getDay());

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    return () => {
      abortRef.current?.abort();
      window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
    };
  }, []);

  const goTo = useCallback(
    (i: number) => {
      setStep(i);
      setReached((r) => Math.max(r, i));
    },
    []
  );

  const handleImprove = useCallback(() => {
    setImproving(true);
    try {
      const { script: improved, changes } = improveScript(script);
      setScript(improved);
      setImproveChanges(changes);
      setShowImproved(true);
    } catch (e) {
      setAnalyzeError(e instanceof Error ? e.message : "Não foi possível melhorar o roteiro.");
    } finally {
      setImproving(false);
    }
  }, [script]);

  const handleTestVoice = useCallback(() => {
    speakStop();
    speakNarration(
      "Olá! Esta é uma amostra da voz da narração do seu vídeo. Se a pronúncia dos nomes não ficar boa, ajuste na seção Pronúncia do roteiro.",
      settings.narrationVoice
    );
  }, [settings.narrationVoice]);

  const analyze = useCallback(async () => {
    setAnalyzeError("");
    if (script.trim().length < 20) {
      setAnalyzeError("O roteiro é muito curto. Escreva pelo menos um parágrafo.");
      return;
    }
    setAnalyzing(true);
    try {
      // Tenta a API (Node). Em hospedagem estática (GitHub Pages) a rota não
      // existe, então faz fallback para o motor de análise local — o fluxo
      // continua funcional nos dois casos.
      let data: AnalysisResult | null = null;
      try {
        const res = await fetch("/api/ai/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script, settings }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) data = json.data as AnalysisResult;
        }
      } catch {
        data = null;
      }
      if (!data) data = analyzeScriptLocal(script, settings);
      setAnalysis(data);
      setImagesApproved(false);
      setAudioApproved(false);
      setVideoApproved(false);
      setVariants([]);
      setSelectedId("");
      setSchedules([]);
      goTo(1);
    } catch (e) {
      setAnalyzeError(e instanceof Error ? e.message : "Erro ao analisar.");
    } finally {
      setAnalyzing(false);
    }
  }, [script, settings, goTo]);

  const renderOne = useCallback(
    async (platform: Platform, format: VideoFormat) => {
      if (!analysis) return;
      const key = `${platform}-${format}`;
      const orientation: "vertical" | "horizontal" =
        format === "short" ? "vertical" : "horizontal";

      const ac = new AbortController();
      abortRef.current?.abort();
      abortRef.current = ac;

      setRendering(true);
      setRenderError("");
      setRenderProgress((p) => ({ ...p, [key]: 0 }));
      setRenderStage((s) => ({ ...s, [key]: "Iniciando…" }));

      try {
        const result = await renderVideo({
          scenes: analysis.scenes,
          captions: analysis.captions,
          orientation,
          music: settings.musicInVideo,
          signal: ac.signal,
          onProgress: (pr) => setRenderProgress((p) => ({ ...p, [key]: pr })),
          onStage: (st) => setRenderStage((s) => ({ ...s, [key]: st })),
        });

        const cover = makeCover(
          analysis.scenes,
          analysis.title,
          orientation,
          analysis.captions
        );
        const variant = buildVariant(
          platform,
          format,
          analysis.scenes,
          analysis.captions,
          result.videoUrl,
          cover,
          platform === "instagram"
            ? analysis.hashtags.instagram
            : analysis.hashtags.youtube,
          result.duration
        );

        setVariants((prev) => {
          const rest = prev.filter(
            (v) => !(v.platform === platform && v.format === format)
          );
          return [...rest, variant];
        });
        setRenderProgress((p) => ({ ...p, [key]: 1 }));
        setRenderStage((s) => ({ ...s, [key]: "Pronto" }));
      } catch (e) {
        if (ac.signal.aborted) return;
        setRenderError(
          e instanceof Error ? e.message : "Falha ao gravar o vídeo."
        );
      } finally {
        setRendering(false);
      }
    },
    [analysis, settings.musicInVideo]
  );

  const renderAll = useCallback(async () => {
    if (!analysis) return;
    const jobs: { platform: Platform; format: VideoFormat }[] = [];
    if (settings.platforms.instagram) jobs.push({ platform: "instagram", format: "short" });
    if (settings.platforms.youtube) {
      jobs.push({ platform: "youtube", format: "short" });
      jobs.push({ platform: "youtube", format: "long" });
    }
    if (jobs.length === 0) {
      setRenderError("Ative pelo menos uma plataforma nas configurações.");
      return;
    }
    for (const job of jobs) {
      await renderOne(job.platform, job.format);
    }
  }, [analysis, settings.platforms, renderOne]);

  const scheduleAll = useCallback(() => {
    if (!analysis) return;
    const next: ScheduleEntry[] = variants.map((v) =>
      createSchedule(v.platform, v.format, v.label, publishDay, 0, v.videoUrl, v.cover)
    );
    setSchedules(next);
    setReached(STEPS.length - 1);
  }, [analysis, variants, publishDay]);

  const resetAll = useCallback(() => {
    abortRef.current?.abort();
    setAnalysis(null);
    setImagesApproved(false);
    setAudioApproved(false);
    setVideoApproved(false);
    setVariants([]);
    setRenderProgress({});
    setRenderStage({});
    setRenderError("");
    setSchedules([]);
    setSelectedId("");
    setStep(0);
    setReached(0);
  }, []);

  // gates para o botão "Próximo"
  const gates = [
    analysis !== null, // 0 -> 1
    analysis !== null, // 1 -> 2
    analysis !== null, // 2 -> 3
    analysis !== null, // 3 -> 4
    analysis !== null && imagesApproved && audioApproved, // 4 -> 5
    variants.length > 0, // 5 -> 6
    variants.length > 0, // 6 -> 7
    variants.length > 0 && videoApproved, // 7 -> 8
    true, // último
  ];
  const canNext = step < STEPS.length - 1 && !!gates[step];
  const canBack = step > 0;

  const downloadVariant = (v: Variant) => {
    const a = document.createElement("a");
    a.href = v.videoUrl;
    a.download = `video-${v.platform}-${v.format}.webm`;
    a.click();
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      {/* header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Generrtor<span className="text-violet-400">Video</span>
          </h1>
          <p className="text-sm text-slate-400">
            Roteiro → IA → imagens animadas → áudio → vídeo → capa, legenda,
            hashtags → publicação agendada.
          </p>
        </div>
        {analysis && (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="chip">{analysis.scenes.length} cenas</span>
            <span className="chip">{analysis.totalDuration}s</span>
            <span className="chip">{analysis.tone}</span>
          </div>
        )}
      </header>

      <div className="space-y-5">
        <Stepper
          steps={STEPS}
          current={step}
          reached={reached}
          onSelect={goTo}
        />

        {renderError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {renderError}
          </div>
        )}

        {step === 0 && (
          <ScriptStep
            script={script}
            setScript={setScript}
            settings={settings}
            setSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
            loading={analyzing}
            error={analyzeError}
            onAnalyze={analyze}
            onImprove={handleImprove}
            onTestVoice={handleTestVoice}
            improving={improving}
            improveChanges={improveChanges}
            showImproved={showImproved}
            voices={voices}
          />
        )}
        {step === 1 && analysis && <AnalyzeStep analysis={analysis} />}
        {step === 2 && analysis && <ImagesStep analysis={analysis} />}
        {step === 3 && analysis && (
          <AudioStep analysis={analysis} voiceId={settings.narrationVoice} />
        )}
        {step === 4 && analysis && (
          <ReviewStep
            analysis={analysis}
            imagesApproved={imagesApproved}
            audioApproved={audioApproved}
            setImagesApproved={setImagesApproved}
            setAudioApproved={setAudioApproved}
          />
        )}
        {step === 5 && analysis && (
          <RenderStep
            analysis={analysis}
            variants={variants}
            progress={renderProgress}
            stage={renderStage}
            rendering={rendering}
            onRender={renderOne}
            onRenderAll={renderAll}
            onDownload={downloadVariant}
          />
        )}
        {step === 6 && analysis && (
          <ArtifactsStep
            analysis={analysis}
            variants={variants}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
          />
        )}
        {step === 7 && analysis && (
          <ViewStep
            analysis={analysis}
            variants={variants}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            approved={videoApproved}
            setApproved={setVideoApproved}
          />
        )}
        {step === 8 && (
          <PublishStep
            variants={variants}
            approved={videoApproved}
            schedules={schedules}
            day={publishDay}
            setDay={setPublishDay}
            onSchedule={scheduleAll}
            onReset={resetAll}
          />
        )}

        {/* navegação inferior */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <button
            type="button"
            className="btn-ghost"
            disabled={!canBack}
            onClick={() => goTo(Math.max(0, step - 1))}
          >
            ← Voltar
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="btn-primary"
              disabled={!canNext}
              onClick={() => goTo(Math.min(STEPS.length - 1, step + 1))}
            >
              Próximo →
            </button>
          ) : (
            <span className="chip border-emerald-400/40 bg-emerald-500/15 text-emerald-200">
              ✅ Fluxo concluído
            </span>
          )}
        </div>
      </div>

      <footer className="mt-10 text-center text-xs text-slate-500">
        As imagens, o áudio e o vídeo são gerados e compostos no navegador.
        A publicação real nas plataformas requer a conexão das contas.
      </footer>
    </main>
  );
}
