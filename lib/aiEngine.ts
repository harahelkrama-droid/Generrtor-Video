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
// divide em cenas, extrai personagens, palavras-chave, ajusta durações, monta
// legendas e hashtags. O endpoint /api/ai/analyze usa este motor e pode ser
// trocado por um provedor de IA real (OpenAI/Gemini etc.) sem alterar a
// interface.
//
// Suporta o formato de roteiro estruturado:
//   Título: ...
//   Duração estimada: ...
//   Cenário: ...
//   [0:00 - 0:10] Cena 1: Nome da cena
//   Visual: descrição da imagem com os personagens citados
//   Personagem: (tom) "diálogo"
//   Efeito sonoro: ...
//   Texto na tela: ...
//
// As imagens geradas são fiéis aos personagens citados no roteiro — o motor
// extrai a lista de personagens (falantes + citados nas visuais) e nunca
// inventa personagens novos.
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  "a", "o", "os", "as", "um", "uma", "uns", "umas", "de", "do", "da", "das",
  "que", "e", "ou", "com", "para", "por", "em", "no", "na", "nos", "nas", "se",
  "sem", "seu", "sua", "como", "mais", "muito", "muita", "muitos", "muitas", "já",
  "ainda", "este", "esta", "esse", "essa", "isto", "isso", "aquele", "aquela",
  "sou", "somos", "sendo", "tem", "temos", "tendo", "você", "vocês", "ele",
  "ela", "eles", "elas", "nós", "eu", "me", "meu", "minha", "só", "será",
  "poder", "pode", "posso", "podem", "quando", "onde", "qual", "porque", "mas",
  "bem", "depois", "antes", "então", "assim", "sempre", "nunca", "nem", "sim",
  "não", "fazer", "feito", "faça", "primeiro", "segundo", "terceiro", "quarto",
  "quinto", "hoje", "cada", "passos", "passo", "forma", "tudo", "gente",
  "personagem", "personagens", "fiel", "fieis", "roteiro", "cena", "cenas",
  "video", "vídeo", "dialogo", "diálogo", "apresenta", "celebra", "visual",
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

// ---------------------------------------------------------------------------
// Parser do roteiro estruturado
// ---------------------------------------------------------------------------

interface RawDialogue {
  speaker: string;
  text: string;
  raw: string; // conteúdo original, para reemitir no roteiro melhorado
}

interface RawScene {
  timeRange?: string;
  startSec: number;
  endSec: number;
  title: string;
  visual: string;
  dialogues: RawDialogue[];
  soundEffects: string;
  onScreenText: string;
}

interface StructuredScript {
  title: string;
  estimatedDuration: string;
  scenario: string;
  pronunciations: Record<string, string>;
  scenes: RawScene[];
}

function toSeconds(t: string): number {
  const m = t.match(/(\d{1,2}):(\d{2})/);
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

const KEYS = /^(título|title|duração estimada|duração|cenar?io|cenário|visual|efeito sonoro|texto na tela|cena|todos)/i;

function parseStructuredScript(script: string): StructuredScript | null {
  const lines = script.split(/\r?\n/);
  const result: StructuredScript = {
    title: "",
    estimatedDuration: "",
    scenario: "",
    pronunciations: {},
    scenes: [],
  };
  let current: RawScene | null = null;

  const sceneHeader = /^\[(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\]\s*Cena\s*(\d+)\s*:\s*(.+)$/i;
  const visualLine = /^visual\s*:\s*(.+)$/i;
  const soundLine = /^efeito\s+sonoro\s*:\s*(.+)$/i;
  const screenLine = /^texto\s+na\s+tela\s*:\s*(.+)$/i;
  const titleLine = /^título\s*:\s*(.+)$/i;
  const durationLine = /^duração\s+(estimada)?\s*:\s*(.+)$/i;
  const scenarioLine = /^cen[aá]r?io\s*:\s*(.+)$/i;
  const dialogueLine = /^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*:\s*(.+)$/;

  let hasStructure = false;

  const ensureScene = (title: string) => {
    if (!current) current = blankScene(title);
    return current;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    let m: RegExpMatchArray | null;

    if ((m = line.match(sceneHeader))) {
      hasStructure = true;
      if (current) result.scenes.push(current);
      current = blankScene(m[4].trim());
      current.timeRange = `${m[1]} - ${m[2]}`;
      current.startSec = toSeconds(m[1]);
      current.endSec = toSeconds(m[2]);
      continue;
    }
    if ((m = line.match(titleLine))) {
      hasStructure = true;
      result.title = m[1].trim();
      continue;
    }
    if ((m = line.match(durationLine))) {
      hasStructure = true;
      result.estimatedDuration = m[2].trim();
      continue;
    }
    if ((m = line.match(scenarioLine))) {
      hasStructure = true;
      result.scenario = m[1].trim();
      continue;
    }
    if ((m = line.match(visualLine))) {
      hasStructure = true;
      ensureScene("").visual = m[1].trim();
      continue;
    }
    if ((m = line.match(soundLine))) {
      hasStructure = true;
      ensureScene("").soundEffects = m[1].trim();
      continue;
    }
    if ((m = line.match(screenLine))) {
      hasStructure = true;
      ensureScene("").onScreenText = m[1].trim();
      continue;
    }
    if (KEYS.test(line)) continue; // ignora chaves sem valor
    const pronHeader = line.match(/^pron[uú]ncia\s*:\s*(.*)$/i);
    if (pronHeader) {
      hasStructure = true;
      const rest = pronHeader[1].trim();
      if (rest) {
        const pm = rest.match(/^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*[=:]\s*(.+)$/);
        if (pm) result.pronunciations[pm[1].trim()] = pm[2].trim();
      }
      continue;
    }
    if ((m = line.match(dialogueLine))) {
      hasStructure = true;
      const speaker = m[1].trim();
      const content = m[2].trim();
      // Extrai o que está entre aspas, se houver; senão usa o conteúdo.
      const quoted = content.match(/"([^"]+)"/);
      const text = quoted ? quoted[1].trim() : content.replace(/^\(.*?\)\s*/, "").trim();
      ensureScene("").dialogues.push({ speaker, text, raw: content });
      continue;
    }
    // linha livre "Nome = forma de pronunciar" → pronúncia
    const pronFree = line.match(/^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*=\s*(.+)$/);
    if (pronFree) {
      hasStructure = true;
      result.pronunciations[pronFree[1].trim()] = pronFree[2].trim();
      continue;
    }
    // linha livre: adiciona ao visual da cena atual (descrição contínua)
    if (current) {
      current.visual = current.visual ? `${current.visual} ${line}` : line;
    }
  }
  if (current) result.scenes.push(current);

  if (!hasStructure) return null;
  return result;
}

function blankScene(title: string): RawScene {
  return {
    startSec: 0,
    endSec: 0,
    title,
    visual: "",
    dialogues: [],
    soundEffects: "",
    onScreenText: "",
  };
}

// ---------------------------------------------------------------------------
// Melhorar o roteiro
// Normaliza/completa um roteiro estruturado ou converte um roteiro livre para
// o formato estruturado — resultando em um roteiro "certinho" com Título,
// Cenário, cenas com intervalo de tempo, Visual e diálogos bem formados.
// ---------------------------------------------------------------------------

export interface ImproveResult {
  script: string;
  changes: string[];
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function ensureQuotes(raw: string): string {
  const t = raw.trim();
  if (/"/.test(t)) return t;
  return `"${t}"`;
}

function normalizeStructured(parsed: StructuredScript): ImproveResult {
  const changes: string[] = [];
  const title = parsed.title || "Vídeo";
  if (!parsed.title) changes.push("Adicionado título padrão para o roteiro.");

  const scenario =
    parsed.scenario || "Ambiente definido pelas cenas do roteiro.";
  if (!parsed.scenario) changes.push("Adicionado cenário padrão.");

  const estimated =
    parsed.estimatedDuration ||
    `${parsed.scenes.reduce((a, s) => Math.max(a, s.endSec), 0)} segundos`;

  // garante que cada cena tem título, visual e intervalo de tempo
  let cursor = 0;
  const scenes = parsed.scenes.map((s, i) => {
    let title = s.title || `Cena ${i + 1}`;
    let visual = s.visual;
    let start = s.startSec;
    let end = s.endSec;

    if (!s.title) changes.push(`Cena ${i + 1}: adicionei título "${title}".`);
    if (!visual) {
      visual = `${title} com os personagens citados, ambientado no cenário do roteiro.`;
      changes.push(`Cena ${i + 1}: adicionei a descrição Visual.`);
    }
    if (end <= start) {
      const dur = Math.max(5, Math.min(15, countWords(visual) / 2.3 + 1.5));
      start = cursor;
      end = cursor + Math.round(dur);
      changes.push(`Cena ${i + 1}: defini o intervalo de tempo [${fmtTime(start)} - ${fmtTime(end)}].`);
    }
    cursor = end;
    return { ...s, title, visual, startSec: start, endSec: end };
  });

  const lines: string[] = [
    `Título: ${title}`,
    `Duração estimada: ${estimated}`,
    `Cenário: ${scenario}`,
    "",
  ];

  scenes.forEach((s, i) => {
    const header =
      s.title && s.title !== `Cena ${i + 1}`
        ? `[${fmtTime(s.startSec)} - ${fmtTime(s.endSec)}] Cena ${i + 1}: ${s.title}`
        : `[${fmtTime(s.startSec)} - ${fmtTime(s.endSec)}] Cena ${i + 1}`;
    lines.push(header);
    lines.push(`Visual: ${s.visual}`);
    for (const d of s.dialogues) {
      lines.push(`${d.speaker}: ${ensureQuotes(d.raw)}`);
    }
    if (s.soundEffects) lines.push(`Efeito sonoro: ${s.soundEffects}`);
    if (s.onScreenText) lines.push(`Texto na tela: ${s.onScreenText}`);
    lines.push("");
  });

  if (changes.length === 0) changes.push("Roteiro já estava no formato estruturado correto.");
  return { script: lines.join("\n").trim(), changes };
}

/** Converte um roteiro livre (parágrafos) para o formato estruturado. */
function structurePlain(raw: string): ImproveResult {
  const changes: string[] = ["Convertido para o formato estruturado (cenas com tempo, Visual e diálogos)."];

  const paragraphs = raw
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const firstLine = raw.split("\n").find((l) => l.trim().length > 0)?.trim() ?? "";
  const looksLikeTitle =
    firstLine.length > 0 &&
    firstLine.length < 60 &&
    !/[.!?:;]/.test(firstLine) &&
    !firstLine.match(/^(\[|#|Visual|Cena)/i);

  const title = looksLikeTitle ? firstLine : "Vídeo";

  // cenário: se já tem "Cenário:" usa; senão usa um ambiente neutro
  const scenarioMatch = paragraphs.find((p) => /^cen[aá]r?io\s*:/i.test(p));
  const scenario = scenarioMatch
    ? scenarioMatch.replace(/^cen[aá]r?io\s*:\s*/i, "").trim()
    : "Ambiente definido cena a cena pelo roteiro.";

  const dialogueLine = /^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*:\s*(.+)$/;
  const lines: string[] = [
    `Título: ${title}`,
    `Duração estimada: ${paragraphs.length} cenas`,
    `Cenário: ${scenario}`,
    "",
  ];

  let cursor = 0;
  paragraphs.forEach((p, i) => {
    const sentence = p.split(/(?<=[.!?])\s+/)[0];
    const words = sentence.split(/\s+/);
    const title = (words.slice(0, 5).join(" ") || `Cena ${i + 1}`)
      .replace(/\b\w/, (c) => c.toUpperCase());

    // separa diálogos do restante
    const dialogues: { speaker: string; raw: string }[] = [];
    const visualParts: string[] = [];
    for (const line of p.split("\n")) {
      const m = line.trim().match(dialogueLine);
      if (m) {
        dialogues.push({ speaker: m[1].trim(), raw: m[2].trim() });
      } else if (line.trim()) {
        visualParts.push(line.trim());
      }
    }

    const visual = visualParts.length ? visualParts.join(" ") : p.trim();
    const dur = Math.max(5, Math.min(15, countWords(p) / 2.3 + 1.5));
    const start = cursor;
    const end = cursor + Math.round(dur);
    cursor = end;

    lines.push(`[${fmtTime(start)} - ${fmtTime(end)}] Cena ${i + 1}: ${title}`);
    lines.push(`Visual: ${visual}`);
    for (const d of dialogues) {
      lines.push(`${d.speaker}: ${ensureQuotes(d.raw)}`);
    }
    lines.push("");
  });

  return { script: lines.join("\n").trim(), changes };
}

/** Melhorar/normalizar o roteiro do usuário. */
export function improveScript(input: string): ImproveResult {
  const raw = input.trim();
  const parsed = parseStructuredScript(raw);
  if (parsed) return normalizeStructured(parsed);
  return structurePlain(raw);
}

// ---------------------------------------------------------------------------
// Pronúncia dos personagens
// O roteiro pode definir como cada nome deve ser falado:
//   Pronúncia: Zhuang Fangyi = Shuang Fang-yi
//   Pronúncia:
//     Zhuang Fangyi = Shuang Fang-yi
//     Liino = Li-ino
// Também aceita linhas livres do tipo "Nome = forma de pronunciar".
// Isso evita que a voz da IA leia nomes estrangeiros de forma errada.
// ---------------------------------------------------------------------------

function applyPronunciations(
  text: string,
  pronunciations: Record<string, string>
): string {
  const names = Object.keys(pronunciations)
    .filter((n) => n.trim().length > 0)
    .sort((a, b) => b.length - a.length);
  let out = text;
  for (const name of names) {
    const re = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    out = out.replace(re, pronunciations[name]);
  }
  return out;
}

/** Extrai o mapa de pronúncia do roteiro. */
export function parsePronunciations(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  const lines = text.split(/\r?\n/);
  let inSection = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      inSection = false;
      continue;
    }
    const pronHeader = line.match(/^pron[uú]ncia\s*:\s*(.*)$/i);
    if (pronHeader) {
      inSection = true;
      const rest = pronHeader[1].trim();
      if (rest) {
        const m = rest.match(/^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*[=:]\s*(.+)$/);
        if (m) map[m[1].trim()] = m[2].trim();
      }
      continue;
    }
    if (inSection) {
      const m = line.match(/^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*[=:]\s*(.+)$/);
      if (m) {
        map[m[1].trim()] = m[2].trim();
        continue;
      }
      inSection = false; // sai da seção ao encontrar outra coisa
    }
    // linha livre: "Nome = forma de pronunciar"
    const m = line.match(/^([A-ZÀ-Ú][\w\s'’-]{1,40}?)\s*=\s*(.+)$/);
    if (m) {
      map[m[1].trim()] = m[2].trim();
    }
  }
  return map;
}

// ---------------------------------------------------------------------------
// Construção das cenas
// ---------------------------------------------------------------------------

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
  if (kw.length) {
    return kw.map((k) => k.charAt(0).toUpperCase() + k.slice(1)).join(" ");
  }
  return `Cena ${index + 1}`;
}

/** Escolhe paleta/motif pelo conteúdo visual — sem inventar personagens. */
function chooseVisual(text: string, index: number): { motif: Motif; palette: PaletteKey } {
  const t = text.toLowerCase();
  let palette: PaletteKey;
  if (/gelo|neve|cristal|cryo|frio|geada|inverno/.test(t)) palette = "cosmic";
  else if (/luz|lanterna|natal|fogo|festa|elétric|palco|música|music/.test(t)) palette = "sunset";
  else if (/pátio|jardim|floresta|natural|trecho|cidade|rua/.test(t)) palette = "forest";
  else if (/espaço|sistema|digital|tecnológico|rede|lab/.test(t)) palette = "neon";
  else if (/mar|água|rio|porto|chuva/.test(t)) palette = "ocean";
  else palette = PALETTES[index % PALETTES.length];

  let motif: Motif;
  if (/gelo|neve|cristal|aura|cryo|geada/.test(t)) motif = "aurora";
  else if (/luz|festa|palco|elétric|música|microfone|presente/.test(t)) motif = "particles";
  else if (/pátio|cerca|parede|tradição|cidade/.test(t)) motif = "waves";
  else if (/espaço|sistema|digital|tecnológico/.test(t)) motif = "grid";
  else motif = MOTIFS[index % MOTIFS.length];

  return { motif, palette };
}

function buildStructuredScenes(
  parsed: StructuredScript,
  tone: Tone,
  pacing: AppSettings["pacing"],
  pronunciations: Record<string, string>
): Scene[] {
  // Cast global: todos os falantes citados. Nunca inventar personagens.
  const speakers = new Set<string>();
  for (const s of parsed.scenes) {
    for (const d of s.dialogues) speakers.add(d.speaker);
  }

  return parsed.scenes
    .filter((s) => s.title || s.visual || s.dialogues.length > 0)
    .map((s, i) => {
      // personagens da cena: falantes dessa cena + qualquer falante citado
      // na visual (para manter fidelidade quando alguém aparece sem falar).
      const chars = new Set<string>();
      for (const d of s.dialogues) {
        // ignora falantes coletivos ("Todos juntos") — o grupo já é o cast
        if (!/^todos(?:\s+juntos)?$/i.test(d.speaker)) chars.add(d.speaker);
      }
      for (const name of speakers) {
        if (name && s.visual.includes(name)) chars.add(name);
      }
      // se a visual diz que "todos os personagens se reúnem", inclui o cast
      // completo — fiel ao roteiro.
      if (/todos|todas|grupo/i.test(s.visual) && /personagens/i.test(s.visual)) {
        for (const name of speakers) chars.add(name);
      }
      const characters = [...chars];

      const dialogueText = s.dialogues
        .map((d) => d.text)
        .filter(Boolean)
        .join(" ");
      const duration =
        s.endSec > s.startSec
          ? Math.max(3, Math.min(16, s.endSec - s.startSec))
          : Math.max(
              3,
              Math.min(14, Math.round(countWords(dialogueText || s.visual) / (pacing === "fast" ? 3 : pacing === "cinematic" ? 1.8 : 2.3) + 1.5))
            );

      const visualBase = s.visual || s.title;
      const spokenNarration = applyPronunciations(
        dialogueText || visualBase,
        pronunciations
      );
      const { motif, palette } = chooseVisual(`${s.visual} ${s.title}`, i);
      const visualPrompt = [
        `Cena ${i + 1} do vídeo "${parsed.title || "o vídeo"}".`,
        parsed.scenario
          ? `Cenário: ${parsed.scenario.replace(/[.\s]+$/, "")}.`
          : null,
        visualBase,
        `Personagens presentes (fiéis ao roteiro): ${
          characters.length ? characters.join(", ") : "nenhum personagem citado"
        }.`,
        `Estilo visual: paleta ${palette}, elementos ${motif} animados, atmosfera ${TONE_ADJ[tone]}, composição limpa com legenda na parte inferior, sem elementos fora do roteiro.`,
      ]
        .filter(Boolean)
        .join(" ");

      return {
        id: `scene-${i}`,
        index: i,
        title: s.title || titleFrom(dialogueText || visualBase, i),
        narration: dialogueText || visualBase,
        spokenNarration,
        visualPrompt,
        motif,
        palette,
        duration,
        timeRange: s.timeRange,
        characters,
        onScreenText: s.onScreenText || undefined,
        soundEffects: s.soundEffects || undefined,
      } as Scene;
    });
}

function buildPlainScenes(
  script: string,
  tone: Tone,
  pacing: AppSettings["pacing"],
  pronunciations: Record<string, string>
): Scene[] {
  const paragraphs = script
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let chunks: string[];
  if (paragraphs.length >= 2) {
    chunks = paragraphs;
  } else {
    const sentences = script.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
    const per = 2;
    chunks = [];
    for (let i = 0; i < sentences.length; i += per) {
      const group = sentences.slice(i, i + per);
      if (group.length) chunks.push(group.join(" "));
    }
    if (chunks.length < 2) chunks = [script.trim()];
  }

  const wps = pacing === "fast" ? 3.0 : pacing === "cinematic" ? 1.8 : 2.3;

  return chunks.map((chunk, i) => {
    const words = countWords(chunk);
    const duration = Math.max(3, Math.min(14, Math.round(words / wps + 1.5)));
    const motif = MOTIFS[i % MOTIFS.length];
    const palette = PALETTES[i % PALETTES.length];
    return {
      id: `scene-${i}`,
      index: i,
      title: titleFrom(chunk, i),
      narration: chunk,
      spokenNarration: applyPronunciations(chunk, pronunciations),
      visualPrompt:
        `Cena ${i + 1} de um vídeo ${TONE_ADJ[tone]}. Imagem em movimento, ` +
        `estilo ${palette}, com elementos visuais dinâmicos (${motif}), ` +
        `composição limpa para legenda na parte inferior.`,
      motif,
      palette,
      duration,
      characters: [],
    } as Scene;
  });
}

// ---------------------------------------------------------------------------
// Legendas, hashtags e análise principal
// ---------------------------------------------------------------------------

function buildCaptions(scenes: Scene[]): CaptionLine[] {
  const lines: CaptionLine[] = [];
  let cursor = 0;
  for (const s of scenes) {
    const parts = s.narration.split(/(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean);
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

function dedupe(arr: string[]): string[] {
  return [...new Set(arr)].filter(Boolean);
}

function slugifyWord(w: string): string {
  return w
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9à-ÿ]/g, "")
    .slice(0, 24);
}

function buildHashtags(keywords: string[], cast: string[], tone: Tone): {
  instagram: string[];
  youtube: string[];
} {
  const core = keywords.slice(0, 8).map((k) => `#${slugifyWord(k) || "video"}`);
  const castTags = cast.slice(0, 6).map((c) => `#${slugifyWord(c)}`).filter((t) => t !== "#");
  const extraGeneric: Record<Tone, string[]> = {
    inspirador: ["motivacao", "inspiracao", "historias"],
    educativo: ["aprendizagem", "dicas", "educacao"],
    envolvente: ["envolvente", "historia", "contagem"],
    divertido: ["divertido", "comedia", "entretenimento"],
    profissional: ["profissional", "carreira", "negocios"],
  };
  const generic = extraGeneric[tone];
  const ig = [...core, ...castTags, ...generic.slice(0, 6).map((g) => `#${g}`), "#reels", "#viral", "#novovideo"];
  const yt = [...core, ...castTags, ...generic.slice(0, 4).map((g) => `#${g}`), "#youtube", "#shorts", "#video"];
  return {
    instagram: dedupe(ig).slice(0, 30),
    youtube: dedupe(yt).slice(0, 15),
  };
}

export function analyzeScriptLocal(
  script: string,
  settings: AppSettings
): AnalysisResult {
  const clean = script.trim();
  if (clean.length < 20) {
    throw new Error("O roteiro é muito curto. Escreva pelo menos um parágrafo.");
  }

  const parsed = parseStructuredScript(clean);
  const sourceFormat: "structured" | "plain" = parsed ? "structured" : "plain";

  // Pronúncia dos personagens (definida no roteiro) — evita a voz da IA
  // ler nomes estrangeiros de forma errada.
  const pronunciations = parsed?.pronunciations ?? parsePronunciations(clean);

  const scenes = parsed
    ? buildStructuredScenes(parsed, settings.tone, settings.pacing, pronunciations)
    : buildPlainScenes(clean, settings.tone, settings.pacing, pronunciations);

  if (scenes.length === 0) {
    throw new Error("Não foi possível estruturar o roteiro em cenas.");
  }

  const cast = dedupe(scenes.flatMap((s) => s.characters));
  // Palavras-chave extraídas do roteiro original — não do prompt composto
  // (evita palavras genéricas como "imagem", "movimento" nas hashtags).
  const keywords = extractKeywords(`${parsed?.title ?? ""} ${parsed?.scenario ?? ""} ${clean}`, 10);
  const captions = buildCaptions(scenes);
  const hashtags = buildHashtags(keywords, cast, settings.tone);
  const totalDuration = scenes.reduce((acc, s) => acc + s.duration, 0);

  const summary = parsed
    ? `Roteiro estruturado em ${scenes.length} cenas. Cenário: ${parsed.scenario || "não especificado"}. ` +
      `Personagens citados: ${cast.length ? cast.join(", ") : "nenhum citado"}. ` +
      `As imagens são geradas fielmente a partir do roteiro, sem inventar personagens.`
    : `O roteiro foi analisado e estruturado em ${scenes.length} cenas com narração, ` +
      `visual ${TONE_ADJ[settings.tone]} e legendas no tempo de cada cena.`;

  return {
    title: parsed?.title || titleFrom(scenes[0].narration, 0) || "Vídeo gerado",
    summary,
    audience: settings.audience || "Público geral das redes sociais",
    tone: settings.tone,
    scenes,
    keywords,
    hashtags,
    captions,
    totalDuration,
    engine: "local",
    scenario: parsed?.scenario || undefined,
    estimatedDuration: parsed?.estimatedDuration || undefined,
    cast,
    pronunciations,
    sourceFormat,
  };
}
