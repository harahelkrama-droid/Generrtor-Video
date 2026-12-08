import type { Scene } from "@/lib/types";

// ---------------------------------------------------------------------------
// Renderização de cenas animadas em Canvas.
// Funções puras sem dependência de DOM/React: usadas pelo componente de
// preview (animação em tempo real) e pelo gravador do vídeo final.
// Cada cena tem: fundo em gradiente animado, motif cinético, título com glow,
// personagens citados no roteiro (chips), legenda na parte inferior e, quando
// o roteiro indica, o texto exibido na tela. Nada é estático.
// ---------------------------------------------------------------------------

const PALETTES: Record<
  string,
  { from: string; to: string; accent: string }
> = {
  sunset: { from: "#ff7e5f", to: "#feb47b", accent: "#fff3e0" },
  ocean: { from: "#2193b0", to: "#6dd5ed", accent: "#e6f7ff" },
  neon: { from: "#8e2de2", to: "#4a00e0", accent: "#00f0ff" },
  forest: { from: "#134e5e", to: "#71b280", accent: "#e8fff0" },
  cosmic: { from: "#0f0c29", to: "#302b63", accent: "#ffd26f" },
  mono: { from: "#232526", to: "#414345", accent: "#f5f5f5" },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  w: number,
  h: number
) {
  const p = PALETTES[scene.palette] ?? PALETTES.cosmic;
  const shift = (Math.sin(t * 0.35) + 1) / 2;
  const g = ctx.createLinearGradient(
    0,
    h * 0.15,
    w,
    h * 0.95
  );
  g.addColorStop(0, p.from);
  g.addColorStop(shift, p.to);
  g.addColorStop(1, p.from);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // camada de glow sutil e moves
  const glow = ctx.createRadialGradient(
    w * (0.3 + 0.4 * Math.sin(t * 0.6)),
    h * 0.35,
    0,
    w * 0.5,
    h * 0.4,
    w * 0.75
  );
  glow.addColorStop(0, hexA(p.accent, 0.18));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function hexA(hex: string, a: number): string {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function drawMotif(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  const cx = w / 2;
  const cy = h * 0.42;
  switch (scene.motif) {
    case "aurora": {
      ctx.lineWidth = Math.max(3, w * 0.012);
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y =
            cy +
            Math.sin(x * 0.006 + t * 1.2 + i * 0.7) * h * 0.08 +
            i * 22 -
            40;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexA("#ffffff", 0.18 - i * 0.025);
        ctx.stroke();
      }
      break;
    }
    case "waves": {
      ctx.lineWidth = Math.max(2, w * 0.008);
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y =
            cy +
            Math.sin(x * 0.01 + t * 1.6 + i * 0.55) * h * 0.07 +
            i * 26 -
            55;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexA("#ffffff", 0.2 - i * 0.022);
        ctx.stroke();
      }
      break;
    }
    case "grid": {
      ctx.strokeStyle = hexA("#ffffff", 0.12);
      ctx.lineWidth = 1.5;
      const gap = w / 12;
      const off = (t * 14) % gap;
      for (let x = -gap + off; x < w + gap; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = -gap + off; y < h + gap; y += gap) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      break;
    }
    case "particles": {
      const n = 46;
      for (let i = 0; i < n; i++) {
        const seed = i * 137.5;
        const x = ((seed + t * (30 + (i % 5) * 12)) % w + w) % w;
        const y =
          (cy + Math.sin(t * 0.8 + i) * h * 0.25 + ((i * 53) % (h * 0.6))) %
          h;
        const r = 2 + (i % 4);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = hexA("#ffffff", 0.25 + (i % 3) * 0.12);
        ctx.fill();
      }
      break;
    }
    case "orbit": {
      const rings = 3;
      ctx.lineWidth = 2;
      for (let r = 1; r <= rings; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.1 * r, 0, Math.PI * 2);
        ctx.strokeStyle = hexA("#ffffff", 0.14);
        ctx.stroke();
        const a = t * (0.9 / r) + r;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(a) * w * 0.1 * r,
          cy + Math.sin(a) * w * 0.1 * r,
          6 + r * 2,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = hexA("#ffffff", 0.5);
        ctx.fill();
      }
      break;
    }
    case "type": {
      const chars = (scene.title || "AI").split("");
      ctx.font = `700 ${Math.max(18, w * 0.09)}px Inter, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      chars.forEach((ch, i) => {
        const x = cx + (i - (chars.length - 1) / 2) * w * 0.075;
        const y = cy + Math.sin(t * 2 + i * 0.6) * h * 0.02;
        ctx.fillStyle = hexA("#ffffff", 0.28);
        ctx.fillText(ch, x, y);
      });
      break;
    }
  }
  ctx.restore();
}

function drawTitle(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  w: number,
  h: number
) {
  const fontSize = Math.max(20, Math.min(w * 0.075, 64));
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${fontSize}px Inter, "Segoe UI", Arial, sans-serif`;

  // glow
  ctx.shadowColor = "rgba(255,255,255,0.55)";
  ctx.shadowBlur = 24 + Math.sin(t * 3) * 6;
  ctx.fillStyle = "#ffffff";
  const title = scene.title;
  ctx.fillText(title, w / 2, h * 0.2);

  // subtítulo do índice da cena
  ctx.shadowBlur = 0;
  ctx.font = `600 ${Math.max(11, w * 0.026)}px Inter, Arial, sans-serif`;
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.fillText(`CENA ${scene.index + 1}`, w / 2, h * 0.2 + fontSize * 0.9);
  ctx.restore();
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  t: number,
  w: number,
  h: number
) {
  if (!text.trim()) return;
  const fontSize = Math.max(16, Math.min(w * 0.045, 40));
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${fontSize}px Inter, "Segoe UI", Arial, sans-serif`;

  const maxWidth = w * 0.84;
  const lines = wrapText(ctx, text, maxWidth);
  const lineH = fontSize * 1.35;
  const totalH = lines.length * lineH;
  let y = h - h * 0.12 - totalH / 2;

  // scrim
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.fillRect(0, h - h * 0.24, w, h * 0.24);

  ctx.fillStyle = "#ffffff";
  for (const line of lines) {
    y += lineH;
    ctx.fillText(line, w / 2, y);
  }
  ctx.restore();
}

/**
 * Pinta os chips de personagens citados na cena (fiéis ao roteiro, sem
 * inventar nomes).
 */
function drawCast(
  ctx: CanvasRenderingContext2D,
  characters: string[],
  t: number,
  w: number,
  h: number
) {
  if (!characters.length) return;
  ctx.save();
  const fontSize = Math.max(10, Math.min(w * 0.022, 22));
  ctx.font = `600 ${fontSize}px Inter, "Segoe UI", Arial, sans-serif`;
  ctx.textBaseline = "middle";

  let x = w * 0.04;
  const y = h * 0.055;
  const padX = fontSize * 0.9;
  const padY = fontSize * 0.5;

  for (const name of characters) {
    const textW = ctx.measureText(name).width;
    const chipW = textW + padX * 2;
    const chipH = fontSize * 1.9;

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.5;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, chipW, chipH, fontSize * 0.9);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x, y, chipW, chipH);
      ctx.strokeRect(x, y, chipW, chipH);
    }

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(name, x + chipW / 2, y + chipH / 2);

    x += chipW + fontSize * 0.6;
    if (x > w * 0.92) break;
  }
  ctx.restore();
}

/**
 * Texto exibido na tela (indicado no roteiro com "Texto na tela: ..."),
 * exibido grande e destacado — ex.: o encerramento "Boas Festas — ...".
 */
function drawOnScreenText(
  ctx: CanvasRenderingContext2D,
  text: string,
  t: number,
  w: number,
  h: number
) {
  if (!text.trim()) return;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // divide em linhas se for longo
  const fontSize = Math.max(18, Math.min(w * 0.05, 46));
  ctx.font = `800 ${fontSize}px Inter, "Segoe UI", Arial, sans-serif`;
  const lines = wrapText(ctx, text, w * 0.86);
  const lineH = fontSize * 1.3;
  let y = h * 0.55 - ((lines.length - 1) * lineH) / 2;

  ctx.shadowColor = "rgba(255,255,255,0.6)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#ffffff";
  for (const line of lines) {
    y += lineH;
    ctx.fillText(line, w / 2, y);
  }
  ctx.restore();
}

/**
 * Pinta um frame completo de uma cena.
 * t = tempo local da cena em segundos.
 */
export function drawSceneFrame(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  w: number,
  h: number,
  caption?: string
) {
  drawBackground(ctx, scene, t, w, h);
  drawMotif(ctx, scene, t, w, h);
  drawTitle(ctx, scene, t, w, h);
  drawCast(ctx, scene.characters, t, w, h);
  drawCaption(ctx, caption ?? "", t, w, h);
  drawOnScreenText(ctx, scene.onScreenText ?? "", t, w, h);
}

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Captura a capa (thumbnail) de uma cena em um instante do tempo. */
export function captureCover(
  scene: Scene,
  caption: string,
  w: number,
  h: number,
  atTime = 1.2
): string {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d")!;
  drawSceneFrame(ctx, scene, atTime, w, h, caption);
  return c.toDataURL("image/png");
}
