// Tipos centrais da aplicação

export type Platform = "instagram" | "youtube";

export type VideoFormat = "short" | "long";

export type Tone = "inspirador" | "educativo" | "envolvente" | "divertido" | "profissional";

export interface Scene {
  id: string;
  index: number;
  title: string;
  narration: string; // texto que será falado / legendado
  spokenNarration: string; // versão com pronúncia ajustada para o áudio
  visualPrompt: string; // descrição da imagem gerada pela IA
  motif: Motif;
  palette: PaletteKey;
  duration: number; // segundos
  timeRange?: string; // ex.: "0:00 - 0:10"
  characters: string[]; // personagens citados na cena (sem inventar)
  onScreenText?: string; // texto exibido na tela (ex.: "Boas Festas — ...")
  soundEffects?: string; // efeito sonoro indicado no roteiro
}

export type Motif = "aurora" | "waves" | "grid" | "particles" | "orbit" | "type";

export type PaletteKey = "sunset" | "ocean" | "neon" | "forest" | "cosmic" | "mono";

export interface AnalysisResult {
  title: string;
  summary: string;
  audience: string;
  tone: Tone;
  scenes: Scene[];
  keywords: string[];
  hashtags: {
    instagram: string[];
    youtube: string[];
  };
  captions: CaptionLine[];
  totalDuration: number;
  engine: string; // "local" | "provider-name"
  // informações extras do roteiro estruturado
  scenario?: string;
  estimatedDuration?: string;
  cast: string[]; // todos os personagens citados no roteiro
  pronunciations: Record<string, string>; // nome -> forma de pronunciar
  sourceFormat: "structured" | "plain";
}

export type RenderStatus = "idle" | "rendering" | "done" | "error";

export interface Variant {
  id: string;
  platform: Platform;
  format: VideoFormat;
  label: string;
  orientation: "vertical" | "horizontal";
  videoUrl: string;
  cover: string; // data URL png
  captions: CaptionLine[];
  hashtags: string[];
  duration: number;
}

export interface CaptionLine {
  start: number;
  end: number;
  text: string;
}

export interface ScheduleEntry {
  id: string;
  platform: Platform;
  format: VideoFormat;
  label: string;
  day: number; // 0..6 (dom..sáb)
  hour: number; // 0..23
  scheduledAt: string; // ISO
  bestWindow: string;
  status: "pending" | "scheduled";
  videoUrl?: string;
  cover?: string;
}

export interface AppSettings {
  tone: Tone;
  audience: string;
  pacing: "fast" | "normal" | "cinematic";
  narrationVoice: string; // id da voz do speechSynthesis
  musicInVideo: boolean;
  platforms: { instagram: boolean; youtube: boolean };
}
