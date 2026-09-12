import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const inputSchema = z.object({
  name: z.string().trim().max(100).default("someone special"),
  occasion: z.string().trim().max(100).default("special occasion"),
  tone: z.string().trim().max(80).default("warm and heartfelt"),
  from: z.string().trim().max(100).default(""),
  details: z.string().trim().max(500).default(""),
});

const localMessage = (value: z.infer<typeof inputSchema>) => {
  const recipient = value.name || "someone special";
  const detail = value.details ? ` I keep thinking about ${value.details.trim()}.` : "";
  const signature = value.from ? ` With love, ${value.from}.` : "";
  const openings = [
    `Dear ${recipient}, today is a beautiful reminder of how much joy you bring into the world.`,
    `${recipient}, some people make ordinary moments feel like memories worth keeping—and you are one of them.`,
    `For ${recipient}, may this ${value.occasion} hold the warmth, laughter, and little surprises you truly deserve.`,
  ];
  return `${openings[Math.floor(Math.random() * openings.length)]}${detail} May the days ahead be as bright and meaningful as you are.${signature}`;
};

async function createAiMessage(value: z.infer<typeof inputSchema>) {
  const apiKey = process.env["GROQ_API_KEY"] || process.env["OPENAI_API_KEY"];
  if (!apiKey) return null;
  const groq = Boolean(process.env["GROQ_API_KEY"]);
  const endpoint = groq
    ? "https://api.groq.com/openai/v1/chat/completions"
    : "https://api.openai.com/v1/chat/completions";
  const model = groq
    ? process.env["GROQ_MODEL"] || "llama-3.3-70b-versatile"
    : process.env["OPENAI_MODEL"] || "gpt-4o-mini";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.92,
      max_tokens: 220,
      messages: [
        {
          role: "system",
          content:
            "Write a unique, warm digital wish. Avoid clichés and do not use markdown. Keep it to one short heartfelt paragraph.",
        },
        {
          role: "user",
          content: `Recipient: ${value.name || "someone special"}\nOccasion: ${value.occasion}\nTone: ${value.tone}\nSender: ${value.from || "not provided"}\nPersonal details: ${value.details || "not provided"}`,
        },
      ],
    }),
  });
  if (!response.ok) throw new Error("AI service could not generate a message right now.");
  const data = await response.json();
  return String(data.choices?.[0]?.message?.content || "").trim() || null;
}

export const Route = createFileRoute("/api/wishes/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const value = inputSchema.parse(await request.json());
          try {
            const message = await createAiMessage(value);
            if (message) return Response.json({ message, generatedBy: "ai" });
          } catch (error) {
            console.warn("AI message generation failed; using local variation.", error);
          }
          return Response.json({ message: localMessage(value), generatedBy: "local-fallback" });
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Invalid request";
          return Response.json({ error: message }, { status: 400 });
        }
      },
    },
  },
});
