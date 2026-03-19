import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { buildLoomUserPrompt, loomSystemPrompt } from "../../../lib/loom-prompt";
import type { LoomInput, LoomOutput } from "../../../types/loom";

const MODEL_NAME = "MiniMax-M2.1";

const client = new OpenAI({
  apiKey: process.env.MINIMAX_API_KEY,
  baseURL: process.env.MINIMAX_BASE_URL || "https://api.minimaxi.com/v1"
});

const loomInputSchema = z.object({
  meta: z.object({
    version: z.string(),
    language: z.string(),
    request_id: z.string()
  }),
  event_input: z.object({
    title: z.string(),
    time: z.string(),
    stage_hint: z.string().optional(),
    scene: z.string(),
    raw_description: z.string(),
    known_facts: z.array(z.string()),
    suspected_unknowns: z.array(z.string()),
    user_goal: z.string(),
    domain: z.string(),
    analysis_mode: z.enum(["standard", "deep"])
  })
});

function maskKey(key?: string) {
  if (!key) return "missing";
  if (key.length <= 8) return `${key.slice(0, 2)}***`;
  return `${key.slice(0, 4)}***${key.slice(-4)}`;
}

function extractFirstJsonObject(text: string): string {
  const start = text.indexOf("{");
  if (start === -1) {
    throw new Error("模型返回中没有找到 JSON 对象起点");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }

    if (ch === "\"") {
      inString = true;
      continue;
    }

    if (ch === "{") depth++;
    if (ch === "}") depth--;

    if (depth === 0) {
      return text.slice(start, i + 1);
    }
  }

  throw new Error("模型返回的 JSON 对象不完整");
}

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const jsonText = extractFirstJsonObject(text);
    return JSON.parse(jsonText);
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const input = loomInputSchema.parse(rawBody) as LoomInput;

    const response = await client.chat.completions.create({
      model: MODEL_NAME,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            loomSystemPrompt +
            "\n\n你必须只输出一个 JSON 对象。不要输出 markdown，不要输出解释，不要输出额外说明，不要在 JSON 前后添加任何字符。"
        },
        {
          role: "user",
          content: buildLoomUserPrompt(input)
        }
      ]
    });

    const content = response.choices?.[0]?.message?.content || "{}";
    const parsed = safeJsonParse(content) as LoomOutput;

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("weave route error full:", error);

    return NextResponse.json(
      {
        error: error?.message || "weave_failed",
        debug: {
          model: MODEL_NAME,
          baseURL: process.env.MINIMAX_BASE_URL || "https://api.minimaxi.com/v1",
          apiKeyPrefix: maskKey(process.env.MINIMAX_API_KEY),
          errorMessage: error?.message || null,
          errorStatus: error?.status || null,
          errorCode: error?.code || null,
          errorType: error?.type || null,
          rawError: error?.error || null
        }
      },
      { status: 500 }
    );
  }
}
