/* Anime Photo Studio — editor 100% no navegador.
   Temas inspirados em: Jujutsu Kaisen, Re:Zero, Persona 4 e Persona 5. */

"use strict";

/* ================================================================
   1. DEFINIÇÕES DOS TEMAS
   Cada tema tem: filtro base (CSS filter), sobreposições de cor
   (composite ops), vinheta, extras (scanlines/brasas/faixas) e selo.
   ================================================================ */
const THEMES = {
  jjk: {
    id: "jjk",
    name: "Jujutsu Kaisen",
    tagline: "Energia amaldiçoada · roxo e ciano",
    color: "#a78bfa",
    swatch: "linear-gradient(135deg,#12061f 0%,#6d28d9 45%,#06b6d4 100%)",
    filter: { brightness: 0.94, contrast: 1.3, saturate: 1.2, hue: -10, sepia: 0, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 135, stops: [["rgba(76,29,149,0.95)", 0], ["rgba(8,145,178,0.55)", 1]] },
      { op: "screen", angle: 200, stops: [["rgba(124,58,237,0.32)", 0], ["rgba(0,0,0,0)", 0.62]] },
      { op: "screen", angle: 20, stops: [["rgba(34,211,238,0.22)", 0.65], ["rgba(0,0,0,0)", 1]] },
    ],
    vignette: 0.62,
    sparks: { color: "rgba(167,139,250,0.55)", color2: "rgba(34,211,238,0.5)" },
    badge: { text: "JUJUTSU KAISEN", fg: "#f5f3ff", bg: "rgba(88,28,135,0.82)", bar: "#22d3ee" },
  },

  rezero: {
    id: "rezero",
    name: "Re:Zero",
    tagline: "Melancolia gelada · azul e névoa",
    color: "#38bdf8",
    swatch: "linear-gradient(135deg,#020617 0%,#0369a1 45%,#a5f3fc 100%)",
    filter: { brightness: 1.0, contrast: 1.14, saturate: 1.05, hue: 8, sepia: 0.06, gray: 0.05 },
    overlays: [
      { op: "soft-light", angle: 160, stops: [["rgba(12,74,110,0.9)", 0], ["rgba(186,230,253,0.5)", 1]] },
      { op: "screen", angle: 90, stops: [["rgba(125,211,252,0.28)", 0], ["rgba(0,0,0,0)", 0.55]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(15,60,92,0.5)", 1]] },
    ],
    mist: true,
    vignette: 0.42,
    badge: { text: "RE:ZERO", fg: "#ecfeff", bg: "rgba(12,74,110,0.85)", bar: "#7dd3fc" },
  },

  p4: {
    id: "p4",
    name: "Persona 4",
    tagline: "TV do mundo · amarelo e vintage",
    color: "#facc15",
    swatch: "linear-gradient(135deg,#1c1917 0%,#ca8a04 45%,#fef9c3 100%)",
    filter: { brightness: 1.04, contrast: 1.22, saturate: 1.28, hue: -4, sepia: 0.28, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 120, stops: [["rgba(161,98,7,0.9)", 0], ["rgba(254,240,138,0.55)", 1]] },
      { op: "overlay", angle: 45, stops: [["rgba(250,204,21,0.4)", 0], ["rgba(0,0,0,0)", 0.75]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.65], ["rgba(113,63,18,0.42)", 1]] },
    ],
    scanlines: true,
    vignette: 0.5,
    badge: { text: "PERSONA 4", fg: "#1c1917", bg: "rgba(250,204,21,0.92)", bar: "#1c1917" },
  },

  p5: {
    id: "p5",
    name: "Persona 5",
    tagline: "Ladrões fantasma · vermelho e preto",
    color: "#ef4444",
    swatch: "linear-gradient(135deg,#0a0a0a 0%,#dc2626 50%,#fafafa 100%)",
    filter: { brightness: 0.99, contrast: 1.38, saturate: 1.3, hue: -6, sepia: 0, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 150, stops: [["rgba(153,27,27,0.95)", 0], ["rgba(250,250,250,0.35)", 1]] },
      { op: "overlay", angle: 30, stops: [["rgba(220,38,38,0.5)", 0], ["rgba(0,0,0,0)", 0.7]] },
      { op: "multiply", angle: 90, stops: [["rgba(255,255,255,0)", 0.55], ["rgba(60,0,0,0.55)", 1]] },
    ],
    stripes: true,
    vignette: 0.58,
    badge: { text: "PERSONA 5", fg: "#fafafa", bg: "rgba(153,27,27,0.9)", bar: "#fafafa" },
  },

  fatezero: {
    id: "fatezero",
    name: "Fate/Zero",
    tagline: "Noite de servos · azul-marinho e ouro",
    color: "#fbbf24",
    swatch: "linear-gradient(135deg,#020617 0%,#1e3a8a 45%,#fbbf24 100%)",
    filter: { brightness: 0.93, contrast: 1.3, saturate: 0.95, hue: -8, sepia: 0.04, gray: 0.04 },
    overlays: [
      { op: "soft-light", angle: 135, stops: [["rgba(15,23,63,0.95)", 0], ["rgba(51,65,85,0.5)", 1]] },
      { op: "screen", angle: 200, stops: [["rgba(251,191,36,0.3)", 0], ["rgba(0,0,0,0)", 0.6]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(10,15,35,0.55)", 1]] },
    ],
    sparks: { color: "rgba(251,191,36,0.55)", color2: "rgba(147,197,253,0.4)" },
    vignette: 0.6,
    badge: { text: "FATE/ZERO", fg: "#fef3c7", bg: "rgba(15,23,42,0.88)", bar: "#fbbf24" },
  },

  fatestay: {
    id: "fatestay",
    name: "Fate/stay night",
    tagline: "Unlimited Blade Works · céu carmesim",
    color: "#fb923c",
    swatch: "linear-gradient(135deg,#1c1917 0%,#b91c1c 45%,#fb923c 100%)",
    filter: { brightness: 1.0, contrast: 1.32, saturate: 1.22, hue: -14, sepia: 0.12, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 150, stops: [["rgba(127,29,29,0.95)", 0], ["rgba(253,186,116,0.5)", 1]] },
      { op: "screen", angle: 90, stops: [["rgba(251,146,60,0.32)", 0], ["rgba(0,0,0,0)", 0.58]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(60,20,10,0.5)", 1]] },
    ],
    mist: "253,186,116",
    vignette: 0.52,
    badge: { text: "FATE/STAY NIGHT", fg: "#fff1f2", bg: "rgba(127,29,29,0.9)", bar: "#fb923c" },
  },

  konosuba: {
    id: "konosuba",
    name: "KonoSuba",
    tagline: "Caos alegre · cores saturadas",
    color: "#22d3ee",
    swatch: "linear-gradient(135deg,#0ea5e9 0%,#a855f7 50%,#fde047 100%)",
    filter: { brightness: 1.07, contrast: 1.12, saturate: 1.45, hue: 6, sepia: 0, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 120, stops: [["rgba(14,165,233,0.85)", 0], ["rgba(253,224,71,0.55)", 1]] },
      { op: "overlay", angle: 45, stops: [["rgba(168,85,247,0.35)", 0], ["rgba(0,0,0,0)", 0.7]] },
      { op: "screen", angle: 200, stops: [["rgba(255,255,255,0.16)", 0], ["rgba(0,0,0,0)", 0.5]] },
    ],
    sparks: { color: "rgba(34,211,238,0.5)", color2: "rgba(232,121,249,0.45)" },
    vignette: 0.3,
    badge: { text: "KONOSUBA", fg: "#082f49", bg: "rgba(34,211,238,0.92)", bar: "#a855f7" },
  },

  maid: {
    id: "maid",
    name: "Dragon Maid",
    tagline: "Kobayashi · pastel aconchegante",
    color: "#f472b6",
    swatch: "linear-gradient(135deg,#fda4af 0%,#fef2f2 45%,#86efac 100%)",
    filter: { brightness: 1.07, contrast: 1.06, saturate: 1.18, hue: 0, sepia: 0.05, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 140, stops: [["rgba(244,114,182,0.75)", 0], ["rgba(134,239,172,0.5)", 1]] },
      { op: "screen", angle: 90, stops: [["rgba(255,247,237,0.26)", 0], ["rgba(0,0,0,0)", 0.6]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.65], ["rgba(80,50,60,0.35)", 1]] },
    ],
    mist: "255,247,237",
    vignette: 0.32,
    badge: { text: "DRAGON MAID", fg: "#fff1f2", bg: "rgba(244,63,94,0.9)", bar: "#22c55e" },
  },

  dragonball: {
    id: "dragonball",
    name: "Dragon Ball",
    tagline: "Ki dourado · laranja e céu azul",
    color: "#f97316",
    swatch: "linear-gradient(135deg,#1d4ed8 0%,#f97316 55%,#fde047 100%)",
    filter: { brightness: 1.03, contrast: 1.3, saturate: 1.38, hue: -6, sepia: 0, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 135, stops: [["rgba(194,65,12,0.9)", 0], ["rgba(56,189,248,0.5)", 1]] },
      { op: "overlay", angle: 30, stops: [["rgba(249,115,22,0.4)", 0], ["rgba(0,0,0,0)", 0.7]] },
      { op: "multiply", angle: 90, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(30,40,90,0.45)", 1]] },
    ],
    aura: { rgb: "253,224,71", a: 0.5 },
    vignette: 0.5,
    badge: { text: "DRAGON BALL", fg: "#1c1917", bg: "rgba(249,115,22,0.92)", bar: "#1d4ed8" },
  },

  naruto: {
    id: "naruto",
    name: "Naruto",
    tagline: "Vila da Folha · laranja e verde",
    color: "#fb923c",
    swatch: "linear-gradient(135deg,#14532d 0%,#f97316 50%,#fbbf24 100%)",
    filter: { brightness: 1.02, contrast: 1.22, saturate: 1.25, hue: 4, sepia: 0.06, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 135, stops: [["rgba(154,52,18,0.9)", 0], ["rgba(74,222,128,0.45)", 1]] },
      { op: "screen", angle: 200, stops: [["rgba(251,146,60,0.26)", 0], ["rgba(0,0,0,0)", 0.6]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.62], ["rgba(40,30,15,0.45)", 1]] },
    ],
    sparks: { color: "rgba(251,146,60,0.5)", color2: "rgba(74,222,128,0.4)" },
    vignette: 0.46,
    badge: { text: "NARUTO", fg: "#1c1917", bg: "rgba(251,146,60,0.92)", bar: "#166534" },
  },

  demonslayer: {
    id: "demonslayer",
    name: "Demon Slayer",
    tagline: "Respiração do Sol · carmesim e brasa",
    color: "#ef4444",
    swatch: "linear-gradient(135deg,#0c0a09 0%,#991b1b 45%,#f97316 100%)",
    filter: { brightness: 0.95, contrast: 1.32, saturate: 1.18, hue: -10, sepia: 0.05, gray: 0.05 },
    overlays: [
      { op: "soft-light", angle: 135, stops: [["rgba(69,10,10,0.95)", 0], ["rgba(249,115,22,0.5)", 1]] },
      { op: "screen", angle: 200, stops: [["rgba(220,38,38,0.28)", 0], ["rgba(0,0,0,0)", 0.6]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(28,10,10,0.55)", 1]] },
    ],
    sparks: { color: "rgba(251,113,133,0.55)", color2: "rgba(253,110,10,0.5)" },
    vignette: 0.6,
    badge: { text: "DEMON SLAYER", fg: "#fff1f2", bg: "rgba(127,29,29,0.9)", bar: "#fb923c" },
  },

  spyfamily: {
    id: "spyfamily",
    name: "Spy × Family",
    tagline: "Espionagem elegante · verde e rosa",
    color: "#34d399",
    swatch: "linear-gradient(135deg,#134e4a 0%,#6ee7b7 45%,#fda4af 100%)",
    filter: { brightness: 1.03, contrast: 1.1, saturate: 1.1, hue: 6, sepia: 0.12, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 130, stops: [["rgba(20,83,75,0.9)", 0], ["rgba(253,164,175,0.5)", 1]] },
      { op: "overlay", angle: 40, stops: [["rgba(16,185,129,0.3)", 0], ["rgba(0,0,0,0)", 0.7]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.65], ["rgba(30,45,40,0.4)", 1]] },
    ],
    mist: "255,240,245",
    vignette: 0.4,
    badge: { text: "SPY x FAMILY", fg: "#052e2b", bg: "rgba(110,231,183,0.92)", bar: "#fda4af" },
  },

  onepiece: {
    id: "onepiece",
    name: "One Piece",
    tagline: "Grand Line · oceano e pôr do sol",
    color: "#38bdf8",
    swatch: "linear-gradient(135deg,#0c4a6e 0%,#0ea5e9 45%,#fbbf24 100%)",
    filter: { brightness: 1.05, contrast: 1.2, saturate: 1.35, hue: -6, sepia: 0.08, gray: 0 },
    overlays: [
      { op: "soft-light", angle: 140, stops: [["rgba(12,74,110,0.9)", 0], ["rgba(251,191,36,0.55)", 1]] },
      { op: "screen", angle: 180, stops: [["rgba(56,189,248,0.25)", 0], ["rgba(0,0,0,0)", 0.55]] },
      { op: "multiply", angle: 0, stops: [["rgba(255,255,255,0)", 0.6], ["rgba(20,50,80,0.45)", 1]] },
    ],
    aura: { rgb: "251,191,36", a: 0.35 },
    vignette: 0.45,
    badge: { text: "ONE PIECE", fg: "#1c1917", bg: "rgba(251,191,36,0.92)", bar: "#0ea5e9" },
  },
};

/* Ordena os temas na ordem que aparecem no painel. */
const THEME_ORDER = ["jjk", "rezero", "p4", "p5", "fatezero", "fatestay", "naruto", "dragonball", "konosuba", "maid", "demonslayer", "spyfamily", "onepiece"];

const FORMATS = [
  { id: "original", label: "Original", w: 0, h: 0 },
  { id: "square", label: "1:1 Feed", w: 1080, h: 1080 },
  { id: "portrait", label: "4:5 Retrato", w: 1080, h: 1350 },
  { id: "story", label: "9:16 Stories", w: 1080, h: 1920 },
];

/* ================================================================
   2. ESTADO
   ================================================================ */
const state = {
  image: null,          // ImageBitmap ou HTMLImageElement
  fileName: "foto",
  theme: "jjk",
  format: "square",
  intensity: 100,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  badge: true,
  grain: true,
};

/* ================================================================
   3. ELEMENTOS
   ================================================================ */
const $ = (id) => document.getElementById(id);
const dropzone = $("dropzone");
const dropInner = $("dropInner");
const fileInput = $("fileInput");
const preview = $("preview");
const themesEl = $("themes");
const formatsEl = $("formats");
const downloadBtn = $("downloadBtn");
const resetBtn = $("resetBtn");
const hint = $("hint");

/* ================================================================
   4. UI — cartões de tema, chips de formato, sliders
   ================================================================ */
function buildThemeCards() {
  themesEl.innerHTML = "";
  for (const id of THEME_ORDER) {
    const t = THEMES[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-card" + (state.theme === id ? " active" : "");
    btn.style.setProperty("--tc", t.color);
    btn.style.setProperty("--tgrad", t.swatch);
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(state.theme === id));
    btn.innerHTML = `
      <span class="theme-swatch"></span>
      <b>${t.name}</b>
      <small>${t.tagline}</small>`;
    btn.addEventListener("click", () => {
      state.theme = id;
      buildThemeCards();
      scheduleRender();
    });
    themesEl.appendChild(btn);
  }
}

function buildFormatChips() {
  formatsEl.innerHTML = "";
  for (const f of FORMATS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "format-chip" + (state.format === f.id ? " active" : "");
    btn.textContent = f.label;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(state.format === f.id));
    btn.addEventListener("click", () => {
      state.format = f.id;
      buildFormatChips();
      scheduleRender();
    });
    formatsEl.appendChild(btn);
  }
}

function bindSlider(id, key, labelId) {
  const el = $(id);
  const label = $(labelId);
  el.addEventListener("input", () => {
    state[key] = Number(el.value);
    label.textContent = el.value;
    scheduleRender();
  });
}

bindSlider("intensity", "intensity", "intensityVal");
bindSlider("brightness", "brightness", "brightnessVal");
bindSlider("contrast", "contrast", "contrastVal");
bindSlider("saturation", "saturation", "saturationVal");

$("badge").addEventListener("change", (e) => { state.badge = e.target.checked; scheduleRender(); });
$("grain").addEventListener("change", (e) => { state.grain = e.target.checked; scheduleRender(); });

/* ================================================================
   5. UPLOAD (clique + arrastar)
   ================================================================ */
dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
});

["dragenter", "dragover"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("dragover"); })
);
["dragleave", "drop"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); })
);
dropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
});
fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) loadFile(file);
  fileInput.value = "";
});

async function loadFile(file) {
  if (!file.type.startsWith("image/")) {
    hint.textContent = "Escolha um arquivo de imagem (JPG, PNG ou WEBP).";
    return;
  }
  try {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      bitmap = await loadImageElement(URL.createObjectURL(file));
    }
    state.image = bitmap;
    state.fileName = (file.name || "foto").replace(/\.[^.]+$/, "");
    dropInner.classList.add("hidden");
    preview.classList.remove("hidden");
    dropzone.classList.add("has-image");
    downloadBtn.disabled = false;
    resetBtn.disabled = false;
    hint.textContent = "Arraste outra foto sobre a área para trocar. Tudo acontece no seu dispositivo.";
    renderNow();
  } catch (err) {
    console.error(err);
    hint.textContent = "Não consegui abrir essa imagem. Tente outra.";
  }
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

resetBtn.addEventListener("click", () => {
  state.image = null;
  preview.classList.add("hidden");
  dropInner.classList.remove("hidden");
  dropzone.classList.remove("has-image");
  downloadBtn.disabled = true;
  resetBtn.disabled = true;
  hint.textContent = "Sua foto é processada apenas no seu navegador — nada é enviado para servidores.";
});

/* ================================================================
   6. MOTOR DE RENDERIZAÇÃO
   ================================================================ */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

/** Dimensões de saída conforme o formato escolhido. */
function targetSize() {
  const img = state.image;
  const f = FORMATS.find((x) => x.id === state.format);
  if (f.w > 0) return { w: f.w, h: f.h };
  // Original: mantém proporção, limita o maior lado em 1600px.
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  return { w: Math.round(img.width * scale), h: Math.round(img.height * scale) };
}

/** Retângulo de recorte "cover" da imagem para a proporção alvo. */
function coverCrop(img, tw, th) {
  const targetAR = tw / th;
  const imgAR = img.width / img.height;
  let sw, sh, sx, sy;
  if (imgAR > targetAR) {
    sh = img.height;
    sw = sh * targetAR;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = sw / targetAR;
    sx = 0;
    sy = (img.height - sh) / 2;
  }
  return { sx, sy, sw, sh };
}

/** Monta a string de filtros do canvas (escala os efeitos pela intensidade). */
function buildFilterString(theme, k) {
  const adjB = 1 + state.brightness / 100;
  const adjC = 1 + state.contrast / 100;
  const adjS = 1 + state.saturation / 100;
  const b = lerp(1, theme.filter.brightness, k) * adjB;
  const c = lerp(1, theme.filter.contrast, k) * adjC;
  const s = lerp(1, theme.filter.saturate, k) * adjS;
  const hue = lerp(0, theme.filter.hue, k);
  const sep = lerp(0, theme.filter.sepia, k);
  const gray = lerp(0, theme.filter.gray, k);
  return `brightness(${b.toFixed(3)}) contrast(${c.toFixed(3)}) saturate(${s.toFixed(3)}) hue-rotate(${hue.toFixed(1)}deg) sepia(${sep.toFixed(3)}) grayscale(${gray.toFixed(3)})`;
}

/** Gradiente linear no ângulo dado (graus), cobrindo o canvas. */
function makeGradient(ctx, w, h, angle, stops) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const cx = w / 2, cy = h / 2;
  const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const x0 = cx - (Math.cos(rad) * len) / 2;
  const y0 = cy - (Math.sin(rad) * len) / 2;
  const x1 = cx + (Math.cos(rad) * len) / 2;
  const y1 = cy + (Math.sin(rad) * len) / 2;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [color, pos] of stops) g.addColorStop(clamp01(pos), color);
  return g;
}

/** Ruído de filme em um tile reutilizável (evita recriar a cada frame). */
const noiseTile = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const id = ctx.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = 110 + Math.random() * 90;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
    id.data[i + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  return c;
})();

/** Brasas/fragmentos de energia subindo (Jujutsu Kaisen). */
function drawSparks(ctx, w, h, k, seedStr) {
  const theme = THEMES[state.theme];
  if (!theme.sparks) return;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const count = Math.round(46 * k);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = (0.6 + rnd() * 2.4) * (w / 1080);
    const col = rnd() > 0.5 ? theme.sparks.color : theme.sparks.color2;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Linhas de scan de TV (Persona 4). */
function drawScanlines(ctx, w, h, k) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = `rgba(30,25,10,${0.16 * k})`;
  const step = Math.max(3, Math.round(h / 340));
  for (let y = 0; y < h; y += step * 2) ctx.fillRect(0, y, w, step);
  ctx.restore();
}

/** Faixas diagonais dramáticas (Persona 5). */
function drawStripes(ctx, w, h, k) {
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.strokeStyle = `rgba(255,255,255,${0.14 * k})`;
  ctx.lineWidth = Math.max(2, w * 0.012);
  const gap = Math.max(26, w * 0.07);
  const diag = w + h;
  for (let i = -h; i < diag; i += gap) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h, h);
    ctx.stroke();
  }
  ctx.restore();

  // Faixa vermelha de canto, estilo capa do P5.
  ctx.save();
  ctx.globalAlpha = 0.5 * k;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.78);
  ctx.lineTo(w * 0.34, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Névoa suave no topo (Re:Zero, Fate, Dragon Maid). Aceita cor "r,g,b". */
function drawMist(ctx, w, h, k, rgb = "186,230,253") {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  g.addColorStop(0, `rgba(${rgb},${0.3 * k})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.55);
  ctx.restore();
}

/** Aura de ki subindo do centro-inferior (Dragon Ball). */
function drawAura(ctx, w, h, k, aura) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = k;
  const cx = w / 2;
  const cy = h * 0.78;
  const r = Math.hypot(w, h) * 0.62;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${aura.rgb},${aura.a})`);
  g.addColorStop(0.45, `rgba(${aura.rgb},${aura.a * 0.35})`);
  g.addColorStop(1, `rgba(${aura.rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Vinheta radial escurecendo as bordas. */
function drawVignette(ctx, w, h, strength) {
  if (strength <= 0) return;
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Granulação de filme. */
function drawGrain(ctx, w, h, k) {
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.14 * k;
  const pat = ctx.createPattern(noiseTile, "repeat");
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Selo do tema no canto inferior esquerdo. */
function drawBadge(ctx, w, h, theme) {
  const b = theme.badge;
  const scale = w / 1080;
  const pad = 34 * scale;
  const barW = 8 * scale;
  const fontPx = Math.max(14, 30 * scale);
  ctx.save();
  ctx.font = `700 ${fontPx}px "Segoe UI", system-ui, sans-serif`;
  const textW = ctx.measureText(b.text).width;
  const boxH = fontPx * 2.1;
  const boxW = textW + fontPx * 2.6 + barW;
  const x = pad;
  const y = h - pad - boxH;

  ctx.fillStyle = b.bg;
  roundRect(ctx, x, y, boxW, boxH, 8 * scale);
  ctx.fill();

  ctx.fillStyle = b.bar;
  ctx.fillRect(x, y, barW, boxH);

  ctx.fillStyle = b.fg;
  ctx.textBaseline = "middle";
  ctx.fillText(b.text, x + barW + fontPx * 1.1, y + boxH / 2 + scale);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renderiza a foto completa em `canvas` nas dimensões `W×H`.
 * Usado tanto para o preview (menor) quanto para o download (full).
 */
function renderTo(canvas, W, H) {
  const img = state.image;
  const theme = THEMES[state.theme];
  const k = state.intensity / 100;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Fundo preto (para formatos maiores que a foto, se acontecer).
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  // 1) Foto recortada em "cover" com o filtro base.
  const crop = coverCrop(img, W, H);
  ctx.save();
  ctx.filter = buildFilterString(theme, k);
  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, W, H);
  ctx.restore();

  // 2) Sobreposições de cor do tema.
  for (const ov of theme.overlays) {
    if (!ov.stops || ov.stops.length === 0) continue;
    ctx.save();
    ctx.globalCompositeOperation = ov.op;
    ctx.globalAlpha = k;
    ctx.fillStyle = makeGradient(ctx, W, H, ov.angle || 0, ov.stops);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 3) Extras específicos do tema.
  if (theme.mist) drawMist(ctx, W, H, k, theme.mist === true ? undefined : theme.mist);
  if (theme.scanlines) drawScanlines(ctx, W, H, k);
  if (theme.stripes) drawStripes(ctx, W, H, k);
  if (theme.sparks) drawSparks(ctx, W, H, k, state.fileName + W);
  if (theme.aura) drawAura(ctx, W, H, k, theme.aura);

  // 4) Vinheta + granulação.
  drawVignette(ctx, W, H, theme.vignette * k);
  if (state.grain) drawGrain(ctx, W, H, Math.max(k, 0.35));

  // 5) Selo.
  if (state.badge) drawBadge(ctx, W, H, theme);
}

/* ================================================================
   7. PREVIEW (com debounce) E DOWNLOAD
   ================================================================ */
let renderTimer = null;
function scheduleRender() {
  if (!state.image) return;
  clearTimeout(renderTimer);
  renderTimer = setTimeout(renderNow, 90);
}

function renderNow() {
  if (!state.image) return;
  const { w, h } = targetSize();
  // Preview com no máximo 960px no maior lado (rápido e suave).
  const scale = Math.min(1, 960 / Math.max(w, h));
  renderTo(preview, Math.round(w * scale), Math.round(h * scale));
}

downloadBtn.addEventListener("click", () => {
  if (!state.image) return;
  const { w, h } = targetSize();
  const out = document.createElement("canvas");
  renderTo(out, w, h);
  out.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${state.fileName}-${THEMES[state.theme].name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, "image/png");
});

/* ================================================================
   8. INICIALIZAÇÃO
   ================================================================ */
buildThemeCards();
buildFormatChips();
