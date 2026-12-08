"use client";

import { useEffect, useRef } from "react";
import type { Scene } from "@/lib/types";
import { drawSceneFrame } from "@/lib/sceneDraw";

interface Props {
  scene: Scene;
  caption?: string;
  className?: string;
  playing?: boolean;
}

/**
 * Canvas com a cena animada em tempo real (gradiente, motif cinético,
 * título com glow, legenda). Nunca é estático.
 */
export default function SceneCanvas({
  scene,
  caption,
  className,
  playing = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef(caption);

  useEffect(() => {
    captionRef.current = caption;
  }, [caption]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(160, Math.round(rect.width * dpr));
      const h = Math.max(200, Math.round((rect.width * 9) / 16 * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const t = performance.now() / 1000;
      drawSceneFrame(ctx, scene, t, w, h, captionRef.current ?? "");
    };

    let raf = 0;
    const loop = () => {
      render();
      raf = requestAnimationFrame(loop);
    };
    render();
    if (playing) {
      raf = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(raf);
  }, [scene, playing]);

  return (
    <canvas
      ref={canvasRef}
      className={className ?? "w-full rounded-xl bg-black/40"}
      style={{ aspectRatio: "16 / 9" }}
    />
  );
}
