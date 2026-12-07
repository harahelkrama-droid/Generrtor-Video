import type { CaptionLine, Scene, Variant } from "@/lib/types";
import { drawSceneFrame, makeCanvas } from "@/lib/sceneDraw";
import { renderSoundtrack } from "@/lib/audioEngine";

// ---------------------------------------------------------------------------
// Gravador de vídeo.
// Combina o stream do canvas animado (captureStream) com a trilha de áudio
// sintetizada (MediaStreamAudioDestinationNode) via MediaRecorder, produzindo
// um arquivo .webm real com animação + som. A gravação é em tempo real.
// ---------------------------------------------------------------------------

export interface RenderOptions {
  scenes: Scene[];
  captions: CaptionLine[];
  orientation: "vertical" | "horizontal";
  music: boolean;
  signal: AbortSignal;
  onProgress?: (p: number) => void;
  onStage?: (stage: string) => void;
}

export interface RenderResult {
  videoUrl: string;
  blob: Blob;
  duration: number;
  width: number;
  height: number;
}

function pickMime(): string | null {
  if (typeof window === "undefined" || !window.MediaRecorder) return null;
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {
      /* ignore */
    }
  }
  return null;
}

function captionForTime(captions: CaptionLine[], time: number): string {
  for (const c of captions) {
    if (time >= c.start && time <= c.end) return c.text;
  }
  return "";
}

export async function renderVideo(opts: RenderOptions): Promise<RenderResult> {
  const { scenes, captions, orientation, music, signal, onProgress, onStage } = opts;

  const mime = pickMime();
  if (!mime) {
    throw new Error(
      "Seu navegador não suporta gravação de vídeo (MediaRecorder). Use o Chrome ou Edge."
    );
  }

  const width = orientation === "vertical" ? 1080 : 1920;
  const height = orientation === "vertical" ? 1920 : 1080;
  const fps = 30;
  const totalDuration = scenes.reduce((a, s) => a + s.duration, 0);

  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d")!;

  // Trilha de áudio
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let audioCtx: AudioContext | null = null;
  let audioBuffer: AudioBuffer | null = null;

  onStage?.("Gerando áudio");
  if (music) {
    const { buffer } = await renderSoundtrack(scenes);
    audioBuffer = buffer;
  }

  const canvasStream = canvas.captureStream(fps);
  const tracks = [...canvasStream.getVideoTracks()];

  if (audioBuffer) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    audioCtx = new Ctx();
    await audioCtx.resume();
    audioDest = audioCtx.createMediaStreamDestination();
    const src = audioCtx.createBufferSource();
    src.buffer = audioBuffer;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.9;
    src.connect(gain).connect(audioDest);
    src.connect(audioCtx.destination); // também ouve durante a gravação
    tracks.push(...audioDest.stream.getAudioTracks());
  }

  const stream = new MediaStream(tracks);
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise<RenderResult>((resolve, reject) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime.split(";")[0] });
      resolve({
        videoUrl: URL.createObjectURL(blob),
        blob,
        duration: totalDuration,
        width,
        height,
      });
    };
    recorder.onerror = (e) => reject(e);
  });

  recorder.start(100);
  onStage?.("Gravando cenas");

  // Animação em tempo real, sincronizada com o áudio
  await new Promise<void>((resolve) => {
    const startTs = performance.now();
    if (audioCtx && audioBuffer) {
      const src = audioCtx.createBufferSource();
      src.buffer = audioBuffer;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain).connect(audioDest!);
      src.connect(audioCtx.destination);
      src.start();
    }

    function frame(now: number) {
      if (signal.aborted) {
        resolve();
        return;
      }
      const elapsed = (now - startTs) / 1000;
      if (elapsed >= totalDuration) {
        ctx.clearRect(0, 0, width, height);
        resolve();
        return;
      }

      let acc = 0;
      for (const scene of scenes) {
        if (elapsed >= acc && elapsed < acc + scene.duration) {
          const localT = elapsed - acc;
          drawSceneFrame(
            ctx,
            scene,
            localT,
            width,
            height,
            captionForTime(captions, elapsed)
          );
          break;
        }
        acc += scene.duration;
      }

      onProgress?.(Math.min(1, elapsed / totalDuration));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // pequeno fill no último frame
  ctx.clearRect(0, 0, width, height);
  const last = scenes[scenes.length - 1];
  if (last) {
    drawSceneFrame(ctx, last, last.duration - 0.2, width, height, "");
  }

  await new Promise((r) => setTimeout(r, 120));
  recorder.stop();
  if (audioCtx) {
    audioCtx.close().catch(() => undefined);
  }

  const result = await done;
  onStage?.("Pronto");
  return result;
}

/** Gera a capa (thumbnail PNG) para um conjunto de cenas. */
export function makeCover(
  scenes: Scene[],
  title: string,
  orientation: "vertical" | "horizontal",
  captions: CaptionLine[]
): string {
  const width = orientation === "vertical" ? 1080 : 1920;
  const height = orientation === "vertical" ? 1920 : 1080;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  drawSceneFrame(ctx, scenes[0], 1.0, width, height, captions[0]?.text ?? title);
  return canvas.toDataURL("image/png");
}

/** Construtor de variantes (curto IG / curto YT / longo YT). */
export function buildVariant(
  platform: Variant["platform"],
  format: Variant["format"],
  scenes: Scene[],
  captions: CaptionLine[],
  videoUrl: string,
  cover: string,
  hashtags: string[],
  duration: number
): Variant {
  const orientation: "vertical" | "horizontal" = format === "short" ? "vertical" : "horizontal";
  return {
    id: `${platform}-${format}-${Date.now()}`,
    platform,
    format,
    label:
      platform === "instagram"
        ? "Instagram Reels (curto)"
        : format === "short"
          ? "YouTube Shorts (curto)"
          : "YouTube (longo)",
    orientation,
    videoUrl,
    cover,
    captions,
    hashtags,
    duration,
  };
}
