import { NextRequest, NextResponse } from "next/server";
import { analyzeScriptLocal } from "@/lib/aiEngine";
import type { AppSettings } from "@/lib/types";

// ---------------------------------------------------------------------------
// Endpoint que recebe o roteiro e envia para a IA.
// Por padrão usa o motor de análise local. Para conectar um provedor real
// (OpenAI, Gemini, etc.), basta trocar a chamada em `analyze` abaixo e
// configurar a chave de API no ambiente. A resposta mantém o mesmo formato.
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const script: string = (body?.script ?? "").toString();
    const settings: AppSettings = body?.settings ?? {
      tone: "envolvente",
      audience: "",
      pacing: "normal",
      narrationVoice: "",
      musicInVideo: true,
      platforms: { instagram: true, youtube: true },
    };

    // --- Aqui entra a integração com um provedor de IA real ---
    // ex.: const result = await callOpenAI(script, settings);
    const result = analyzeScriptLocal(script, settings);

    return NextResponse.json({ ok: true, data: result });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erro ao analisar o roteiro.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
