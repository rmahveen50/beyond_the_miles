import { Handler } from "@netlify/functions";
import OpenAI from "openai";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY!;
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const handler: Handler = async (event) => {
  try {
    if (!OPENAI_API_KEY) return resp(500, { error: "Missing OPENAI_API_KEY" });
    if (!event.body) return resp(400, { error: "Empty body" });

    const { question, context } = JSON.parse(event.body);

    const prompt = [
      {
        role: "system",
        content:
          "You are a travel assistant. Answer ONLY using the information in CONTEXT. If the answer isn't in the context, say you don't have that info. Be concise and helpful.",
      },
      {
        role: "user",
        content:
`QUESTION:
${question}

CONTEXT (my trips):
${context}`,
      },
    ];

    const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
    const chat = await openai.chat.completions.create({
      model: MODEL,
      messages: prompt as any,
      temperature: 0.2,
    });

    const answer = chat.choices?.[0]?.message?.content ?? "";
    return resp(200, { answer });
  } catch (e: any) {
    return resp(500, { error: e?.message || "server error" });
  }
};

function resp(statusCode: number, body: any) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}
