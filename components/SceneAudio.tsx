"use client";

import { useRef, useState } from "react";
import type { Scene } from "@/lib/types";
import { speakNarration, speakStop } from "@/lib/audioEngine";
import { renderSoundtrack } from "@/lib/audioEngine";

interface Props {
  scene: Scene;
  voiceId?: string;
}

/**
 * Preview de áudio da cena:
 * - "Ouvir narração": fala o texto da cena com a voz do navegador.
 * - "Tocar trilha": toca a música sintetizada dessa cena (a mesma base usada
 *   no vídeo final).
 */
export default function SceneAudio({ scene, voiceId }: Props) {
  const [loading, setLoading] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const stopAll = () => {
    speakStop();
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => undefined);
      ctxRef.current = null;
    }
  };

  const hearNarration = () => {
    stopAll();
    // fala a versão com pronúncia ajustada (nomes dos personagens corretos)
    speakNarration(scene.spokenNarration || scene.narration, voiceId);
  };

  const playTrack = async () => {
    stopAll();
    try {
      setLoading(true);
      const { buffer } = await renderSoundtrack([scene]);
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
        const ctx = new Ctx();
      ctxRef.current = ctx;
      await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.8;
      src.connect(gain).connect(ctx.destination);
      src.start();
      src.onended = () => {
        ctx.close().catch(() => undefined);
        ctxRef.current = null;
        setLoading(false);
      };
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn-ghost" onClick={hearNarration}>
        ▶ Ouvir narração
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={playTrack}
        disabled={loading}
      >
        {loading ? "Carregando…" : "♪ Tocar trilha da cena"}
      </button>
      <button type="button" className="btn-danger" onClick={stopAll}>
        ■ Parar
      </button>
    </div>
  );
}
