import type { Platform, ScheduleEntry, VideoFormat } from "@/lib/types";

// ---------------------------------------------------------------------------
// Tabela de melhores horários de publicação por dia da semana (médias de
// engajamento por plataforma/formato). Usada para sugerir (e confirmar) o
// melhor horário ao agendar a publicação.
// ---------------------------------------------------------------------------

export interface TimeWindow {
  day: number; // 0=dom ... 6=sáb
  label: string;
  hour: number;
  score: number;
}

const WINDOWS: Record<
  "instagram-short" | "youtube-short" | "youtube-long",
  TimeWindow[]
> = {
  "instagram-short": [
    { day: 0, label: "Domingo", hour: 19, score: 8 },
    { day: 1, label: "Segunda", hour: 12, score: 7 },
    { day: 2, label: "Terça", hour: 12, score: 9 },
    { day: 3, label: "Quarta", hour: 18, score: 9 },
    { day: 4, label: "Quinta", hour: 19, score: 10 },
    { day: 5, label: "Sexta", hour: 18, score: 9 },
    { day: 6, label: "Sábado", hour: 15, score: 7 },
  ],
  "youtube-short": [
    { day: 0, label: "Domingo", hour: 18, score: 7 },
    { day: 1, label: "Segunda", hour: 12, score: 8 },
    { day: 2, label: "Terça", hour: 11, score: 9 },
    { day: 3, label: "Quarta", hour: 18, score: 9 },
    { day: 4, label: "Quinta", hour: 12, score: 10 },
    { day: 5, label: "Sexta", hour: 19, score: 9 },
    { day: 6, label: "Sábado", hour: 16, score: 7 },
  ],
  "youtube-long": [
    { day: 0, label: "Domingo", hour: 16, score: 6 },
    { day: 1, label: "Segunda", hour: 17, score: 7 },
    { day: 2, label: "Terça", hour: 15, score: 8 },
    { day: 3, label: "Quarta", hour: 16, score: 10 },
    { day: 4, label: "Quinta", hour: 15, score: 9 },
    { day: 5, label: "Sexta", hour: 17, score: 8 },
    { day: 6, label: "Sábado", hour: 14, score: 6 },
  ],
};

const DAY_NAMES = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export function keyFor(platform: Platform, format: VideoFormat): keyof typeof WINDOWS {
  if (platform === "instagram") return "instagram-short";
  return format === "short" ? "youtube-short" : "youtube-long";
}

/** Melhor horário do dia para uma plataforma/formato. */
export function bestSchedule(
  platform: Platform,
  format: VideoFormat,
  day: number
): { hour: number; label: string; score: number } {
  const key = keyFor(platform, format);
  const list = WINDOWS[key].filter((w) => w.day === day);
  if (list.length) {
    const best = [...list].sort((a, b) => b.score - a.score)[0];
    return { hour: best.hour, label: DAY_NAMES[day], score: best.score };
  }
  // fallback: maior score geral do dia
  const all = WINDOWS[key];
  const maxScore = Math.max(...all.map((w) => w.score));
  const w = all.find((x) => x.score === maxScore)!;
  return { hour: w.hour, label: DAY_NAMES[day], score: w.score };
}

export function dayLabel(day: number): string {
  return DAY_NAMES[day] ?? "Dia";
}

/** Cria um agendamento confirmado para uma variante. */
export function createSchedule(
  platform: Platform,
  format: VideoFormat,
  label: string,
  day: number,
  hour: number,
  videoUrl?: string,
  cover?: string
): ScheduleEntry {
  const best = bestSchedule(platform, format, day);
  const d = new Date();
  d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7 || 7));
  d.setHours(hour, 0, 0, 0);
  return {
    id: `sched-${platform}-${format}-${Date.now()}`,
    platform,
    format,
    label,
    day,
    hour,
    scheduledAt: d.toISOString(),
    bestWindow: `${dayLabel(day)} às ${String(hour).padStart(2, "0")}:00 (melhor horário: ${String(best.hour).padStart(2, "0")}:00)`,
    status: "scheduled",
    videoUrl,
    cover,
  };
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "long",
  });
}
