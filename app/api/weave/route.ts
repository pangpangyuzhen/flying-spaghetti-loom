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

async function requestLoom(input: LoomInput, compact = false) {
  const compactRule = compact
    ? `
额外要求：
1. 输出必须更短、更紧凑。
2. known_information 最多 3 条。
3. unknown_information 最多 3 条。
4. inferred_information 最多 3 条。
5. actors 最多 3 个。
6. relations 最多 3 条。
7. turning_points 最多 3 条。
8. risks 最多 3 条。
9. interventions 最多 3 条。
10. world_rules 最多 3 条。
11. 每个 description 尽量控制在一句话。
`
    : "";

  const response = await client.chat.completions.create({
    model: MODEL_NAME,
    temperature: 0.2,
    max_tokens: 2200,
    messages: [
      {
        role: "system",
        content:
          loomSystemPrompt +
          `
你必须只输出一个 JSON 对象。
不要输出 markdown。
不要输出解释。
不要输出代码块。
不要在 JSON 前后添加任何字符。
` +
          compactRule
      },
      {
        role: "user",
        content: buildLoomUserPrompt(input)
      }
    ]
  });

  const content = response.choices?.[0]?.message?.content || "{}";
  return safeJsonParse(content) as LoomOutput;
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const input = loomInputSchema.parse(rawBody) as LoomInput;

    try {
      const parsed = await requestLoom(input, false);
      return NextResponse.json(parsed);
    } catch (firstError: any) {
      const firstMsg = firstError?.message || "";

      if (
        firstMsg.includes("JSON 对象不完整") ||
        firstMsg.includes("Unexpected end of JSON input")
      ) {
        const parsed = await requestLoom(input, true);
        return NextResponse.json(parsed);
      }

      throw firstError;
    }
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
