import type { Scene } from "@/lib/types";

// ---------------------------------------------------------------------------
// Motor de áudio.
// 1) buildSoundtrack: renderiza uma trilha instrumental (arpejos + pad +
//    pulso) com Web Audio via OfflineAudioContext, cena a cena.
// 2) speakNarration: usa speechSynthesis (voz do navegador) para o preview
//    do áudio da cena.
// A trilha instrumental é gravada junto com o canvas no vídeo final.
// ---------------------------------------------------------------------------

const SCALES = [
  [220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25], // Dó penta
  [196.0, 246.94, 293.66, 349.23, 392.0, 493.88, 587.33], // Sol penta
  [174.61, 220.0, 261.63, 311.13, 349.23, 440.0, 523.25], // Fá penta
  [164.81, 207.65, 246.94, 293.66, 329.63, 415.3, 493.88], // Mi penta
];

function noteAt(scale: number[], step: number): number {
  return scale[((Math.abs(step) % scale.length) + scale.length) % scale.length];
}

export interface Soundtrack {
  buffer: AudioBuffer;
  duration: number;
}

/** Renderiza a trilha e retorna o buffer (assíncrono). */
export async function renderSoundtrack(scenes: Scene[]): Promise<Soundtrack> {
  const total = scenes.reduce((a, s) => a + s.duration, 0) + 1.5;
  const sr = 44100;
  const offline = new OfflineAudioContext(2, Math.ceil(total * sr), sr);

  scenes.forEach((scene, idx) => {
    const start = scenes.slice(0, idx).reduce((a, s) => a + s.duration, 0);
    const scale = SCALES[idx % SCALES.length];
    addSceneMusic(offline, scene, start, scale);
  });

  const buffer = await offline.startRendering();
  return { buffer, duration: total };
}

function addSceneMusic(
  ctx: BaseAudioContext,
  scene: Scene,
  start: number,
  scale: number[]
) {
  const dur = scene.duration;

  // Pad contínuo
  const pad = ctx.createOscillator();
  pad.type = "triangle";
  pad.frequency.value = noteAt(scale, 0);
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0, start);
  padGain.gain.linearRampToValueAtTime(0.05, start + 0.4);
  padGain.gain.setValueAtTime(0.05, start + dur - 0.6);
  padGain.gain.linearRampToValueAtTime(0, start + dur);
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.value = 800;
  pad.connect(padFilter).connect(padGain).connect(ctx.destination);
  pad.start(start);
  pad.stop(start + dur);

  // Arpejo com plucks suaves
  const stepDur = Math.max(0.22, dur / 16);
  const steps = Math.floor(dur / stepDur);
  for (let i = 0; i < steps; i++) {
    const at = start + i * stepDur;
    const freq = noteAt(scale, i * 2 + (scene.index % 3));
    const pluck = ctx.createOscillator();
    pluck.type = "sine";
    pluck.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.06, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + stepDur * 0.9);
    pluck.connect(g).connect(ctx.destination);
    pluck.start(at);
    pluck.stop(at + stepDur);
  }

  // Pulso grave sutil (kick-like)
  const beatDur = Math.max(0.4, dur / 8);
  const beats = Math.floor(dur / beatDur);
  for (let i = 0; i < beats; i++) {
    const at = start + i * beatDur;
    const bass = ctx.createOscillator();
    bass.type = "sine";
    bass.frequency.setValueAtTime(110, at);
    bass.frequency.exponentialRampToValueAtTime(50, at + 0.12);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.1, at);
    bg.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    bass.connect(bg).connect(ctx.destination);
    bass.start(at);
    bass.stop(at + 0.25);
  }
}

/** Toca a narração da cena usando a voz do navegador (preview de áudio). */
export function speakNarration(text: string, voiceId?: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "pt-BR";
  u.rate = 0.95;
  u.pitch = 1;
  if (voiceId) {
    const v = window.speechSynthesis.getVoices().find((x) => x.voiceURI === voiceId);
    if (v) u.voice = v;
  }
  window.speechSynthesis.speak(u);
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices();
}

export function speakStop() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
