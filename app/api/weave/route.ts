import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { buildLoomUserPrompt, loomSystemPrompt } from "../../../lib/loom-prompt";
import type { LoomInput, LoomOutput } from "../../../types/loom";

const MODEL_NAME = "MiniMax-M2.1";
const RUN_MODE = process.env.LOOM_RUN_MODE || "real";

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

function cleanupJsonLike(text: string): string {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

function extractBalancedJson(text: string): string {
  const start = text.indexOf("{");
  if (start === -1) throw new Error("模型返回中没有找到 JSON 对象起点");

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

function extractJSON(text: string): any {
  const raw = cleanupJsonLike(text);

  try {
    return JSON.parse(raw);
  } catch {}

  try {
    const balanced = extractBalancedJson(raw);
    return JSON.parse(balanced);
  } catch {}

  const match = raw.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch {}
  }

  throw new Error("模型返回不是合法JSON");
}

function arr<T>(v: any): T[] {
  return Array.isArray(v) ? v : [];
}

function str(v: any, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function num(v: any, fallback = 0.5): number {
  return typeof v === "number" && !Number.isNaN(v) ? v : fallback;
}

function normalizeLoomOutput(raw: any, input: LoomInput): LoomOutput {
  const eventAnchor =
    typeof raw?.event_anchor === "object" && raw?.event_anchor !== null
      ? raw.event_anchor
      : {};

  const infoState =
    typeof raw?.information_state === "object" && raw?.information_state !== null
      ? raw.information_state
      : {};

  const future =
    typeof raw?.future_projection === "object" && raw?.future_projection !== null
      ? raw.future_projection
      : {};

  const relationship =
    typeof raw?.relationship_structure === "object" && raw?.relationship_structure !== null
      ? raw.relationship_structure
      : {};

  const evolution =
    typeof raw?.evolution === "object" && raw?.evolution !== null
      ? raw.evolution
      : {};

  const knownFromRaw = arr<string>(infoState.known_information).map((item: any) =>
    typeof item === "string"
      ? { content: item, confidence: 0.9, source_type: "model_inferred" }
      : {
          content: str(item?.content),
          confidence: num(item?.confidence, 0.9),
          source_type: str(item?.source_type, "model_inferred")
        }
  );

  const knownFromAlt = arr<string>(infoState.known).map((item: any) => ({
    content: str(item),
    confidence: 0.9,
    source_type: "model_inferred"
  }));

  const unknownFromRaw = arr<any>(infoState.unknown_information).map((item: any) =>
    typeof item === "string"
      ? { content: item, importance: "high" as const }
      : {
          content: str(item?.content),
          importance:
            item?.importance === "low" || item?.importance === "medium" || item?.importance === "high"
              ? item.importance
              : "high"
        }
  );

  const unknownFromAlt = arr<any>(infoState.suspected_unknowns).map((item: any) => ({
    content: str(item),
    importance: "high" as const
  }));

  const inferredFromRaw = arr<any>(infoState.inferred_information).map((item: any) =>
    typeof item === "string"
      ? { content: item, basis: "模型推断", confidence: 0.75 }
      : {
          content: str(item?.content),
          basis: str(item?.basis, "模型推断"),
          confidence: num(item?.confidence, 0.75)
        }
  );

  const inferredFallback =
    str(infoState?.basis) !== ""
      ? [
          {
            content: str(infoState.basis),
            basis: "模型总结",
            confidence: 0.75
          }
        ]
      : [];

  const mostLikely =
    typeof future?.most_likely_outcome === "object" && future?.most_likely_outcome !== null
      ? future.most_likely_outcome
      : {
          title: str(future?.most_likely, "最可能结果"),
          description: str(future?.most_likely, "当前暂无明确结果描述"),
          conditions: [],
          probability_score: 0.55
        };

  const secondOutcome =
    typeof future?.second_outcome === "object" && future?.second_outcome !== null
      ? future.second_outcome
      : {
          title: "第二可能结果",
          description: str(future?.scenario_a || future?.scenario_b, "当前暂无第二结果描述"),
          conditions: [],
          probability_score: 0.3
        };

  const extremeOutcome =
    typeof future?.extreme_outcome === "object" && future?.extreme_outcome !== null
      ? future.extreme_outcome
      : {
          title: "极端结果",
          description: str(future?.scenario_c || future?.scenario_b, "当前暂无极端结果描述"),
          conditions: [],
          probability_score: 0.15
        };

  return {
    meta: {
      version: str(raw?.meta?.version, input.meta.version || "1.0"),
      engine: "flying-spaghetti-loom",
      status: "success"
    },
    event_anchor: {
      event_name:
        str(eventAnchor?.event_name) ||
        str(raw?.event_anchor) ||
        input.event_input.title,
      time_position:
        str(eventAnchor?.time_position) ||
        input.event_input.time,
      current_stage:
        str(eventAnchor?.current_stage) ||
        input.event_input.stage_hint ||
        "阶段待判断",
      scene_definition:
        str(eventAnchor?.scene_definition) ||
        input.event_input.scene
    },
    information_state: {
      known_information:
        knownFromRaw.length > 0 ? knownFromRaw : knownFromAlt,
      unknown_information:
        unknownFromRaw.length > 0 ? unknownFromRaw : unknownFromAlt,
      inferred_information:
        inferredFromRaw.length > 0 ? inferredFromRaw : inferredFallback,
      uncertainty_level:
        infoState?.uncertainty_level === "low" ||
        infoState?.uncertainty_level === "medium" ||
        infoState?.uncertainty_level === "high"
          ? infoState.uncertainty_level
          : "medium"
    },
    actors: arr<any>(raw?.actors).map((actor: any, idx: number) => ({
      name: str(actor?.name || actor?.id, `主体${idx + 1}`),
      role: str(actor?.role, "未定义角色"),
      surface_goal:
        str(actor?.surface_goal) ||
        str(actor?.interest) ||
        "待识别",
      real_goal: str(actor?.real_goal, "待识别"),
      short_term_goal: str(actor?.short_term_goal, "待识别"),
      long_term_goal: str(actor?.long_term_goal, "待识别"),
      resources: arr<string>(actor?.resources).length
        ? arr<string>(actor?.resources)
        : arr<string>(actor?.control),
      constraints: arr<string>(actor?.constraints)
    })),
    relationship_structure: {
      summary:
        str(relationship?.summary) ||
        str(relationship?.core_problem) ||
        "当前关系结构待进一步明确。",
      relations: arr<any>(relationship?.relations).map((r: any) => ({
        from: str(r?.from),
        to: str(r?.to),
        type: str(r?.type, "relation"),
        description: str(r?.description)
      })),
      power_structure: {
        explicit_power_holder:
          str(relationship?.power_structure?.explicit_power_holder) ||
          str(relationship?.power_source) ||
          "待判断",
        implicit_power_holder:
          str(relationship?.power_structure?.implicit_power_holder) ||
          "待判断",
        tension_point:
          str(relationship?.power_structure?.tension_point) ||
          str(relationship?.trust_gradient) ||
          "待判断"
      }
    },
    drivers: arr<any>(raw?.drivers).map((item: any) =>
      typeof item === "string"
        ? { name: item, type: "driver", impact: "medium" as const }
        : {
            name: str(item?.name),
            type: str(item?.type, "driver"),
            impact:
              item?.impact === "low" || item?.impact === "medium" || item?.impact === "high"
                ? item.impact
                : "medium"
          }
    ),
    evolution: {
      timeline:
        arr<string>(evolution?.timeline).length > 0
          ? arr<string>(evolution.timeline)
          : arr<string>(evolution?.possibilities).length > 0
          ? arr<string>(evolution.possibilities)
          : str(evolution?.trend)
          ? [str(evolution.trend)]
          : [],
      current_result: {
        explicit_result:
          str(evolution?.current_result?.explicit_result) ||
          str(evolution?.trend) ||
          "当前已进入分析阶段",
        implicit_result:
          str(evolution?.current_result?.implicit_result) ||
          "隐藏变量仍在影响走向"
      }
    },
    future_projection: {
      most_likely_outcome: {
        title: str(mostLikely?.title, "最可能结果"),
        description: str(mostLikely?.description, "暂无描述"),
        conditions: arr<string>(mostLikely?.conditions),
        probability_score: num(mostLikely?.probability_score, 0.55)
      },
      second_outcome: {
        title: str(secondOutcome?.title, "第二可能结果"),
        description: str(secondOutcome?.description, "暂无描述"),
        conditions: arr<string>(secondOutcome?.conditions),
        probability_score: num(secondOutcome?.probability_score, 0.3)
      },
      extreme_outcome: {
        title: str(extremeOutcome?.title, "极端结果"),
        description: str(extremeOutcome?.description, "暂无描述"),
        conditions: arr<string>(extremeOutcome?.conditions),
        probability_score: num(extremeOutcome?.probability_score, 0.15)
      }
    },
    turning_points: arr<any>(raw?.turning_points).map((item: any) =>
      typeof item === "string"
        ? { name: item, impact: "high" as const }
        : {
            name: str(item?.name),
            impact:
              item?.impact === "low" || item?.impact === "medium" || item?.impact === "high"
                ? item.impact
                : "medium"
          }
    ),
    risks: arr<any>(raw?.risks).map((item: any) =>
      typeof item === "string"
        ? { name: item, severity: "medium" as const }
        : {
            name: str(item?.name),
            severity:
              item?.severity === "low" || item?.severity === "medium" || item?.severity === "high"
                ? item.severity
                : "medium"
          }
    ),
    interventions: arr<any>(raw?.interventions).map((item: any, idx: number) =>
      typeof item === "string"
        ? { name: item, priority: idx + 1 }
        : {
            name: str(item?.name),
            priority: typeof item?.priority === "number" ? item.priority : idx + 1
          }
    ),
    world_rules: arr<string>(raw?.world_rules)
  };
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
再次强调：
- 只返回一个 JSON 对象
- event_anchor 必须是对象，不允许是字符串
- information_state 必须包含 known_information / unknown_information / inferred_information
- future_projection 必须包含 most_likely_outcome / second_outcome / extreme_outcome
- turning_points / risks / interventions 必须是对象数组，不要返回纯字符串数组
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
  const raw = extractJSON(content);
  return normalizeLoomOutput(raw, input);
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const input = loomInputSchema.parse(rawBody) as LoomInput;

    if (RUN_MODE === "mock") {
      return NextResponse.json(buildMockOutput(input));
    }

    try {
      const parsed = await requestLoom(input, false);
      return NextResponse.json(parsed);
    } catch (firstError: any) {
      const firstMsg = firstError?.message || "";

      if (
        firstMsg.includes("JSON 对象不完整") ||
        firstMsg.includes("Unexpected end of JSON input") ||
        firstMsg.includes("不是合法JSON") ||
        firstMsg.includes("double-quoted property name")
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
          mode: RUN_MODE,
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
