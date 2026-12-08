"use client";

import type { AppSettings, Tone } from "@/lib/types";

interface Props {
  script: string;
  setScript: (v: string) => void;
  settings: AppSettings;
  setSettings: (patch: Partial<AppSettings>) => void;
  loading: boolean;
  error: string;
  onAnalyze: () => void;
  voices: SpeechSynthesisVoice[];
}

const EXAMPLE = `Comece com uma pergunta que prenda a atenção no primeiro segundo.

Explique de forma simples o que as pessoas vão aprender ou sentir ao assistir até o final.

Mostre um exemplo concreto, passo a passo, do que está sendo apresentado.

Finalize com um chamado para a ação, convidando a pessoa a seguir e compartilhar.`;

const TONES: { value: Tone; label: string }[] = [
  { value: "envolvente", label: "Envolvente" },
  { value: "inspirador", label: "Inspirador" },
  { value: "educativo", label: "Educativo" },
  { value: "divertido", label: "Divertido" },
  { value: "profissional", label: "Profissional" },
];

export default function ScriptStep({
  script,
  setScript,
  settings,
  setSettings,
  loading,
  error,
  onAnalyze,
  voices,
}: Props) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="glass p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">1. Seu roteiro</h2>
          <button
            type="button"
            className="text-xs font-medium text-violet-300 hover:text-violet-200"
            onClick={() => setScript(EXAMPLE)}
          >
            Usar exemplo
          </button>
        </div>
        <textarea
          className="field min-h-[220px] font-mono text-[13px] leading-relaxed"
          placeholder="Cole aqui o roteiro do seu vídeo. Cada parágrafo vira uma cena do vídeo. A IA vai analisar e estruturar tudo automaticamente…"
          value={script}
          onChange={(e) => setScript(e.target.value)}
        />
        <p className="mt-2 text-xs text-slate-400">
          Divida o roteiro em parágrafos — cada parágrafo vira uma cena com imagem, áudio e legenda.
        </p>
        {error && (
          <p className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}
      </div>

      <div className="glass p-5">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-300">
          Configurações
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-300">Tom do vídeo</span>
            <select
              className="field"
              value={settings.tone}
              onChange={(e) => setSettings({ tone: e.target.value as Tone })}
            >
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-300">
              Ritmo / duração
            </span>
            <select
              className="field"
              value={settings.pacing}
              onChange={(e) =>
                setSettings({
                  pacing: e.target.value as AppSettings["pacing"],
                })
              }
            >
              <option value="fast">Rápido</option>
              <option value="normal">Normal</option>
              <option value="cinematic">Cinematográfico</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-300">
              Público
            </span>
            <input
              className="field"
              placeholder="Ex.: jovens entre 18 e 30 anos"
              value={settings.audience}
              onChange={(e) => setSettings({ audience: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-300">
              Vozes da narração
            </span>
            <select
              className="field"
              value={settings.narrationVoice}
              onChange={(e) => setSettings({ narrationVoice: e.target.value })}
            >
              <option value="">Padrão do navegador (pt-BR)</option>
              {voices
                .filter((v) => v.lang.startsWith("pt"))
                .map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
            </select>
          </label>
          <div className="space-y-3">
            <span className="mb-1 block text-xs font-semibold text-slate-300">
              Plataformas
            </span>
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-violet-500"
                checked={settings.platforms.instagram}
                onChange={(e) =>
                  setSettings({
                    platforms: { ...settings.platforms, instagram: e.target.checked },
                  })
                }
              />
              <span className="text-sm">Instagram</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-violet-500"
                checked={settings.platforms.youtube}
                onChange={(e) =>
                  setSettings({
                    platforms: { ...settings.platforms, youtube: e.target.checked },
                  })
                }
              />
              <span className="text-sm">YouTube</span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={onAnalyze} disabled={loading}>
          {loading ? "Enviando para a IA…" : "▶ Enviar para a IA"}
        </button>
      </div>
    </div>
  );
}
