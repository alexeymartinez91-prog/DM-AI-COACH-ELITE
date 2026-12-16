import { NextResponse } from "next/server";

// Endpoint de IA con proveedor externo opcional.
// - Sin OPENAI_API_KEY ni ANTHROPIC_API_KEY: responde configured=false y la UI
//   usa el motor analítico local. Nunca se simula una conexión.
// - Con clave: llama al proveedor desde el servidor (la clave jamás llega al cliente).

export async function GET() {
  const provider = process.env.OPENAI_API_KEY ? "openai" : process.env.ANTHROPIC_API_KEY ? "anthropic" : null;
  return NextResponse.json({ configured: Boolean(provider), provider });
}

export async function POST(req: Request) {
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!openaiKey && !anthropicKey) {
    return NextResponse.json({ configured: false, reply: null, message: "Proveedor de IA no configurado. Define OPENAI_API_KEY o ANTHROPIC_API_KEY en el servidor." });
  }
  let body: { question?: string; context?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ configured: true, reply: null, message: "Cuerpo de petición no válido." }, { status: 400 });
  }
  const question = (body.question ?? "").slice(0, 2000);
  const context = (body.context ?? "").slice(0, 6000);
  const system = "Eres el AI Coach de DARK MUSCLE, un sistema de culturismo natural. Responde en español usando SOLO el contexto de datos reales del atleta que se te entrega. Distingue hechos, estimaciones y datos insuficientes. Nunca inventes cifras, estudios ni diagnósticos médicos. No recomiendes fármacos ni manipulaciones peligrosas de agua o sales. Si falta información, dilo claramente.";

  try {
    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({
          model: process.env.AI_MODEL ?? "gpt-4o-mini",
          messages: [
            { role: "system", content: system },
            { role: "user", content: `Contexto de datos reales del atleta:\n${context}\n\nPregunta: ${question}` },
          ],
          temperature: 0.3,
        }),
      });
      if (!res.ok) return NextResponse.json({ configured: true, reply: null, message: `El proveedor respondió ${res.status}. Se mantiene la respuesta del motor local.` });
      const json = await res.json();
      return NextResponse.json({ configured: true, provider: "openai", reply: json.choices?.[0]?.message?.content ?? null });
    }
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": anthropicKey as string, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.AI_MODEL ?? "claude-3-5-haiku-latest",
        max_tokens: 800,
        system,
        messages: [{ role: "user", content: `Contexto de datos reales del atleta:\n${context}\n\nPregunta: ${question}` }],
      }),
    });
    if (!res.ok) return NextResponse.json({ configured: true, reply: null, message: `El proveedor respondió ${res.status}. Se mantiene la respuesta del motor local.` });
    const json = await res.json();
    return NextResponse.json({ configured: true, provider: "anthropic", reply: json.content?.[0]?.text ?? null });
  } catch {
    return NextResponse.json({ configured: true, reply: null, message: "Error de red al contactar con el proveedor. Se mantiene la respuesta del motor local." });
  }
}
