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
  onImprove: () => void;
  onTestVoice: () => void;
  improving: boolean;
  improveChanges: string[];
  showImproved: boolean;
  voices: SpeechSynthesisVoice[];
}

const EXAMPLE = `Título: Um Natal Especial em Wuling
Duração estimada: 50 a 60 segundos
Cenário: Um pátio tradicional de Wuling decorado com lanternas e luzes natalinas improvisadas pela Endfield.

[0:00 - 0:10] Cena 1: Abertura e Diplomacia
Visual: Endministrator e Zhuang Fangyi observam uma grande árvore decorada no centro do pátio.
Zhuang Fangyi: (Sorrindo, serena) "Devo admitir, Endministrator... misturar as tradições de Wuling com essa celebração da Endfield trouxe uma paz rara para a região."
Endministrator: "Todo mundo merece uma pausa depois de tanto trabalho, Zhuang Fangyi."

[0:10 - 0:20] Cena 2: Logística vs. Empolgação
Visual: Perlica chega conferindo um tablet enquanto Chen Qianyu passa correndo atrás dela carregando uma pilha enorme de caixas de presente.
Perlica: "Os suprimentos festivos chegaram dentro do prazo. Só... tente não derrubar os presentes antes da hora, Chen."
Chen Qianyu: "Relaxa, Perlica! É tudo treinamento de equilíbrio!"

[0:20 - 0:32] Cena 3: O Toque Gelado de Last Rite
Visual: Todos olham para a árvore sem neve. Last Rite se aproxima em silêncio, ergue sua espada grande e libera uma aura Cryo suave que cobre os galhos e o chão com cristais de gelo brilhantes.
Last Rite: (Tom calmo e sério) "Um rito de inverno... pede o silêncio da geada."
Chen Qianyu: "Uau! Ficou perfeito!"

[0:32 - 0:45] Cena 4: O Show de Natal de Liino
Visual: As luzes da árvore piscam no ritmo de uma batida elétrica. Liino aparece no centro com seu microfone, animando todo mundo.
Liino: (Super animada) "Agora sim o palco está pronto! Preparem-se para o concerto especial de Natal de Talos-II!"
Efeito sonoro: Acorde musical brilhante.

[0:45 - 0:55] Cena 5: Encerramento
Visual: Todos os seis personagens se reúnem em frente à árvore iluminada e congelada, olhando para a câmera.
Todos juntos: "Feliz Natal!"
Texto na tela: Boas Festas — Arknights: Endfield`;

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
  onImprove,
  onTestVoice,
  improving,
  improveChanges,
  showImproved,
  voices,
}: Props) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="glass p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">1. Seu roteiro</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="text-xs font-medium text-violet-300 hover:text-violet-200"
              onClick={() => setScript(EXAMPLE)}
            >
              Usar exemplo
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={onImprove}
              disabled={improving || script.trim().length < 10}
              title="Normaliza e estrutura o roteiro, deixando os prompts da IA corretos"
            >
              {improving ? "Melhorando…" : "⚡ Melhorar roteiro"}
            </button>
          </div>
        </div>
        <textarea
          className="field min-h-[220px] font-mono text-[13px] leading-relaxed"
          placeholder="Cole aqui o roteiro do seu vídeo. Cada parágrafo vira uma cena do vídeo. A IA vai analisar e estruturar tudo automaticamente…"
          value={script}
          onChange={(e) => setScript(e.target.value)}
        />
        <p className="mt-2 text-xs text-slate-400">
          Use o formato estruturado (exemplo acima): Título, Duração estimada,
          Cenário e cenas com [tempo], Visual e diálogos por personagem. A IA gera
          as imagens fielmente aos personagens citados — sem inventar nenhum.

          Nomes estrangeiros podem ser pronunciados errado pela voz. Adicione uma
          seção "Pronúncia: Nome = forma de falar" (ex.: Pronúncia: Zhuang Fangyi = Shuang Fang-yi)
          e a narração falará os nomes corretamente.
        </p>
        {error && (
          <p className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}

        {showImproved && improveChanges.length > 0 && (
          <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/[0.06] p-3">
            <p className="mb-1.5 text-xs font-bold text-emerald-200">
              ✅ Roteiro melhorado — o que foi ajustado:
            </p>
            <ul className="mb-2 list-inside list-disc space-y-0.5 text-[13px] text-emerald-100/90">
              {improveChanges.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
            <details className="text-[13px]">
              <summary className="cursor-pointer text-emerald-200/80 hover:text-emerald-100">
                Ver roteiro melhorado
              </summary>
              <pre className="mt-2 max-h-64 overflow-auto rounded-lg border border-white/10 bg-slate-950/70 p-3 font-mono text-[12px] leading-relaxed text-slate-200">
                {script}
              </pre>
            </details>
          </div>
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
            <button
              type="button"
              className="btn-ghost mt-2 w-full text-xs"
              onClick={onTestVoice}
            >
              ▶ Testar essa voz
            </button>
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
