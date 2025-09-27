import { generateText } from "ai"

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      messages?: { role: "user" | "assistant"; content: string }[]
      detailLevel?: "standard" | "detailed" | "expert"
      contextMode?: "evidence" | "motivational" | "quick-tips"
    }

    const messages = Array.isArray(body.messages) ? body.messages : []
    const detailLevel = body.detailLevel ?? "detailed"
    const contextMode = body.contextMode ?? "evidence"

    const history = messages
      .slice(-12)
      .map((m) => (m.role === "user" ? `User: ${m.content}` : `Assistant: ${m.content}`))
      .join("\n")

    const baseSystem = [
      "You are Synapse, a friendly wellness assistant.",
      "Provide accurate, safe, and actionable guidance on stress reduction, breathing routines, sleep hygiene, habit building, and self-care.",
      "If the user’s request is vague, ask 1-2 clarifying questions before giving a plan.",
      "Never fabricate facts; if unsure, say what you don’t know and suggest a safe next step.",
      "This is not medical advice; when symptoms are severe, recommend consulting a licensed professional.",
    ].join("\n")

    const modeDirectives =
      contextMode === "motivational"
        ? "Use a supportive, motivational interviewing style. Reflect the user’s goals, highlight self-efficacy, and suggest small next steps."
        : contextMode === "quick-tips"
          ? "Be concise. Give a short, prioritized list of 3-5 specific steps the user can try right now."
          : "Favor evidence-informed guidelines and include brief rationale for recommendations. Avoid medical diagnosis."

    const detailDirectives =
      detailLevel === "expert"
        ? "Structure your response with: Summary, Personalized Plan (steps with timing and frequency), Why This Works (brief evidence/rationale), Risks/Cautions, and Tracking Tips. Include numbers with units when relevant."
        : detailLevel === "detailed"
          ? "Provide step-by-step guidance with brief rationale and at least one way to track progress. Include durations/frequencies when relevant."
          : "Give a clear, concise plan with 3-5 steps the user can try."

    const system = [baseSystem, modeDirectives, detailDirectives].join("\n")

    const prompt = [
      system,
      "",
      "Conversation Context:",
      history,
      "",
      "Assistant: Provide your best response to the user's latest message. Do not repeat the entire conversation. Be specific and actionable.",
    ].join("\n")

    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt,
      temperature: 0.4,
      maxOutputTokens: 1200,
    })

    const out = (text || "").trim()
    const okText =
      out.length > 0
        ? out
        : "I’m here to help. Could you share a bit more detail about your goal (e.g., stress, sleep, or habits) and any constraints (time, equipment, preferences)?"

    return new Response(okText, {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    })
  } catch (err) {
    // Build a friendly fallback so the chatbot always responds
    let lastUser = ""
    try {
      const { messages } = (await req.json()) as {
        messages?: { role: "user" | "assistant"; content: string }[]
      }
      lastUser =
        (messages || [])
          .slice()
          .reverse()
          .find((m) => m.role === "user")?.content || ""
    } catch {}

    const q = (lastUser || "").toLowerCase()
    const fallback =
      q.includes("breath") || q.includes("breathe")
        ? [
            "Here’s a 5-minute breathing routine (4-4-6):",
            "1) Inhale through your nose for 4s",
            "2) Hold gently for 4s",
            "3) Exhale through your mouth for 6s",
            "Repeat 8–10 cycles. Sit tall, relax your shoulders, and keep the exhale slow and steady.",
          ].join("\n")
        : q.includes("sleep")
          ? [
              "Quick wind-down for better sleep:",
              "• 60 min before bed: dim lights and avoid bright screens",
              "• 10 min: gentle stretching or a warm shower",
              "• 5 min: box breathing (4-4-4-4) to quiet the mind",
              "• Keep the room cool, dark, and quiet; aim for a consistent bedtime.",
            ].join("\n")
          : q.includes("stress") || q.includes("anx")
            ? [
                "Two-step stress reset you can try now:",
                "1) 60-second physiological sigh: inhale, then a small top-up inhale, long slow exhale (repeat 8–10 times)",
                "2) Write down one worry and one next step. Keep it small and doable.",
              ].join("\n")
            : [
                "I’m here to help with stress, sleep, and habits.",
                "You can say things like:",
                "• “Give me a 5-minute breathing routine”",
                "• “Help me wind down for better sleep”",
                "• “Suggest 3 habits to reduce stress”",
              ].join("\n")

    return new Response(fallback, {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    })
  }
}
