import type {
  AnalysisResult,
  AppSettings,
  CaptionLine,
  Motif,
  PaletteKey,
  Scene,
  Tone,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Motor de análise de roteiro.
// Aplica uma análise estruturada (local, sem chave de API externa) do roteiro:
// divide em cenas, extrai palavras-chave, ajusta durações, monta legendas e
// hashtags. O endpoint /api/ai/analyze usa este motor e pode ser trocado por um
// provedor de IA real (OpenAI/Gemini etc.) sem alterar a interface.
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  "a", "o", "os", "as", "um", "uma", "uns", "umas", "de", "do", "da", "das", "de",
  "que", "e", "ou", "com", "para", "por", "em", "no", "na", "nos", "nas", "se",
  "sem", "seu", "sua", "como", "mais", "muito", "muita", "muitos", "muitas", "já",
  "ainda", "este", "esta", "esse", "essa", "isto", "isso", "aquele", "aquela",
  "ser", "ser", "sou", "somos", "sendo", "ser", "tem", "tem", "temos", "tendo",
  "você", "vocês", "ele", "ela", "eles", "elas", "nós", "eu", "me", "meu", "minha",
  "só", "mais", "mais", "mais", "será", "poder", "pode", "posso", "podem",
  "quando", "onde", "qual", "quando", "porque", "por_q", "será", "mas", "só",
  "muito", "mais", "bem", "só", "depois", "antes", "então", "assim", "sempre",
  "nunca", "nem", "sí", "sim", "não", "lado", "fazer", "feito", "faça",
  "primeiro", "segundo", "terceiro", "quarto", "quinto", "hoje", "cada",
  "passos", "passo", "forma", "tudo", "gente", "conteúdo", "conteudo",
]);

const PALETTES: PaletteKey[] = ["sunset", "ocean", "neon", "forest", "cosmic", "mono"];
const MOTIFS: Motif[] = ["aurora", "waves", "grid", "particles", "orbit", "type"];

const TONE_ADJ: Record<Tone, string> = {
  inspirador: "inspirador e emocional",
  educativo: "claro e didático",
  envolvente: "envolvente e intenso",
  divertido: "divertido e dinâmico",
  profissional: "profissional e confiante",
};

function slugifyWord(w: string): string {
  return w
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u00e0-\u00ff]/g, "")
    .slice(0, 24);
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function countWords(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

function extractKeywords(text: string, max: number): string[] {
  const freq = new Map<string, number>();
  for (const raw of text.split(/\s+|[,;:.!?\n]/)) {
    const w = raw.trim().toLowerCase();
    if (w.length < 4 || STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w);
}

function titleFrom(text: string, index: number): string {
  const kw = extractKeywords(text, 3);
  if (kw.length) return kw.map((k) => k.charAt(0).toUpperCase() + k.slice(1)).join(" ");
  return `Cena ${index + 1}`;
}

function buildScenes(script: string, tone: Tone, pacing: AppSettings["pacing"]): Scene[] {
  const paragraphs = script
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let chunks: string[];
  if (paragraphs.length >= 2) {
    chunks = paragraphs;
  } else {
    // Se o roteiro é um único bloco, divide por frases.
    const sentences = splitSentences(script);
    const per = 2;
    chunks = [];
    for (let i = 0; i < sentences.length; i += per) {
      const group = sentences.slice(i, i + per);
      if (group.length) chunks.push(group.join(" "));
    }
    if (chunks.length < 2) chunks = [script.trim()];
  }

  // Duração base: ~2.3 palavras por segundo, ajustada pelo ritmo.
  const wps = pacing === "fast" ? 3.0 : pacing === "cinematic" ? 1.8 : 2.3;

  const scenes: Scene[] = chunks.map((chunk, i) => {
    const words = countWords(chunk);
    const duration = Math.max(3, Math.min(14, Math.round((words / wps) + 1.5)));
    const motif = MOTIFS[i % MOTIFS.length];
    const palette = PALETTES[i % PALETTES.length];
    return {
      id: `scene-${i}`,
      index: i,
      title: titleFrom(chunk, i),
      narration: chunk,
      visualPrompt:
        `Cena ${i + 1} de um vídeo ${TONE_ADJ[tone]}. Imagem em movimento, ` +
        `estilo ${palette}, com elementos visuais dinâmicos (${motif}), ` +
        `composição limpa para legenda na parte inferior.`,
      motif,
      palette,
      duration,
    };
  });

  return scenes;
}

function buildCaptions(scenes: Scene[]): CaptionLine[] {
  const lines: CaptionLine[] = [];
  let cursor = 0;
  for (const s of scenes) {
    const parts = splitSentences(s.narration);
    if (parts.length === 0) continue;
    const per = Math.max(1, Math.ceil(s.duration / parts.length));
    parts.forEach((part, idx) => {
      const start = cursor + idx * per;
      const end = Math.min(cursor + s.duration, start + per);
      lines.push({ start, end, text: part });
    });
    cursor += s.duration;
  }
  return lines;
}

function buildHashtags(keywords: string[], tone: Tone): { instagram: string[]; youtube: string[] } {
  const core = keywords.slice(0, 8).map((k) => `#${slugifyWord(k) || "video"}`);
  const extraGeneric: Record<Tone, string[]> = {
    inspirador: ["motivacao", "inspiracao", "historias"],
    educativo: ["aprendizagem", "dicas", "educacao"],
    envolvente: ["envolvente", "historia", "contagem"],
    divertido: ["divertido", "comedia", "entretenimento"],
    profissional: ["profissional", "carreira", "negocios"],
  };
  const generic = extraGeneric[tone];
  const ig = [...core, ...generic.slice(0, 6).map((g) => `#${g}`), "#reels", "#viral", "#novovideo"];
  const yt = [...core, ...generic.slice(0, 4).map((g) => `#${g}`), "#youtube", "#shorts", "#video"];
  return {
    instagram: dedupe(ig).slice(0, 30),
    youtube: dedupe(yt).slice(0, 15),
  };
}

function dedupe(arr: string[]): string[] {
  return [...new Set(arr)].filter(Boolean);
}

export function analyzeScriptLocal(
  script: string,
  settings: AppSettings
): AnalysisResult {
  const clean = script.trim();
  if (clean.length < 20) {
    throw new Error("O roteiro é muito curto. Escreva pelo menos um parágrafo.");
  }

  const scenes = buildScenes(clean, settings.tone, settings.pacing);
  const keywords = extractKeywords(clean, 10);
  const captions = buildCaptions(scenes);
  const hashtags = buildHashtags(keywords, settings.tone);
  const totalDuration = scenes.reduce((acc, s) => acc + s.duration, 0);

  const firstScene = scenes[0];

  return {
    title: titleFrom(firstScene.narration, 0) || "Vídeo gerado",
    summary:
      `O roteiro foi analisado e estruturado em ${scenes.length} cenas com narração, ` +
      `visual ${TONE_ADJ[settings.tone]} e legendas no tempo de cada cena.`,
    audience: settings.audience || "Público geral das redes sociais",
    tone: settings.tone,
    scenes,
    keywords,
    hashtags,
    captions,
    totalDuration,
    engine: "local",
  };
}
