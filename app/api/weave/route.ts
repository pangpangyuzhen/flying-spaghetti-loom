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

function extractBalancedJson(text: string): string {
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

function cleanupJsonLike(text: string): string {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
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

function buildMockOutput(input: LoomInput): LoomOutput {
  const title = input.event_input.title || "未命名事件";
  const time = input.event_input.time || "时间未明";
  const stage = input.event_input.stage_hint || "前转折期";
  const scene = input.event_input.scene || "场景未明";

  return {
    meta: {
      version: "1.0",
      engine: "flying-spaghetti-loom-mock",
      status: "success"
    },
    event_anchor: {
      event_name: title,
      time_position: time,
      current_stage: stage,
      scene_definition: scene
    },
    information_state: {
      known_information: input.event_input.known_facts.slice(0, 5).map((item) => ({
        content: item,
        confidence: 0.92,
        source_type: "user_stated"
      })),
      unknown_information: input.event_input.suspected_unknowns.slice(0, 5).map((item) => ({
        content: item,
        importance: "high"
      })),
      inferred_information: [
        {
          content: "当前事件已经进入需要明确关键变量与阶段判断的节点。",
          basis: "输入材料中的事实、未知与问题目标",
          confidence: 0.8
        },
        {
          content: "表面现象之外，更深层可能是关系、资源、预期或边界的问题。",
          basis: "多变量事件的常见结构特征",
          confidence: 0.76
        },
        {
          content: "在不完全信息下，更适合先做方向性推演，再做强结论。",
          basis: "事件推演流程规则",
          confidence: 0.83
        }
      ],
      uncertainty_level: "medium"
    },
    actors: [
      {
        name: "用户视角主体",
        role: "事件描述者 / 决策者",
        surface_goal: "理解当前局势",
        real_goal: "降低不确定性并找到更优行动",
        short_term_goal: "识别阶段与关键变量",
        long_term_goal: "改善事件走向",
        resources: ["已有观察", "连续感知", "问题意识"],
        constraints: ["信息不完整", "部分变量只能推断"]
      },
      {
        name: "外部关键影响方",
        role: "环境 / 市场 / 对方主体",
        surface_goal: "维持自身状态或利益",
        real_goal: "在结构中争取更优位置",
        short_term_goal: "控制风险或保持主动",
        long_term_goal: "形成更稳定结果",
        resources: ["结构位置", "外部变量"],
        constraints: ["同样面临不确定性"]
      }
    ],
    relationship_structure: {
      summary: "当前事件中，表面叙事与底层结构并未完全重合，关键变量仍在逐步显性化。",
      relations: [
        {
          from: "用户视角主体",
          to: "外部关键影响方",
          type: "tension_or_dependency",
          description: "双方之间既有互动依赖，也存在潜在张力，关键在于目标与资源是否一致。"
        }
      ],
      power_structure: {
        explicit_power_holder: "待进一步确认",
        implicit_power_holder: "更接近资源或结构核心的一方",
        tension_point: "目标、资源与边界尚未完全对齐"
      }
    },
    drivers: [
      {
        name: "信息不完全导致的结构不确定性",
        type: "core_driver",
        impact: "high"
      },
      {
        name: "目标与资源的潜在错位",
        type: "structural_driver",
        impact: "medium"
      },
      {
        name: "阶段变化带来的决策压力",
        type: "trigger_driver",
        impact: "medium"
      }
    ],
    evolution: {
      timeline: [
        "事件已发生并被识别为需要推演的对象。",
        "用户开始区分事实、未知与怀疑点。",
        "系统识别到这不是单点问题，而是结构性问题。",
        "接下来将围绕关键变量与关系结构进入更深判断。"
      ],
      current_result: {
        explicit_result: "事件已进入结构化分析阶段。",
        implicit_result: "真正决定走向的仍是隐藏变量与关键转折点。"
      }
    },
    future_projection: {
      most_likely_outcome: {
        title: "进入进一步澄清与判断阶段",
        description: "在补足关键信息前，事件会先表现为方向逐渐清晰，而不是立即出现终局。",
        conditions: ["继续补充事实", "确认关键未知", "观察阶段变化"],
        probability_score: 0.58
      },
      second_outcome: {
        title: "维持方向性判断",
        description: "如果未知变量迟迟未被确认，系统只能给出中等置信度的路径推演。",
        conditions: ["未知信息持续缺失", "过早下结论"],
        probability_score: 0.29
      },
      extreme_outcome: {
        title: "误把推断当事实",
        description: "若将主观推断误当事实，后续行动可能偏离真正的结构问题。",
        conditions: ["忽略未知变量", "在低确定性下强行动"],
        probability_score: 0.13
      }
    },
    turning_points: [
      {
        name: "关键未知变量是否被确认",
        impact: "high"
      },
      {
        name: "事件是否进入下一阶段",
        impact: "high"
      },
      {
        name: "参与方目标是否显性化",
        impact: "medium"
      }
    ],
    risks: [
      {
        name: "将推断误当事实",
        severity: "high"
      },
      {
        name: "只看表面现象，忽略底层结构",
        severity: "high"
      },
      {
        name: "在阶段未明时过早行动",
        severity: "medium"
      }
    ],
    interventions: [
      {
        name: "优先补充最关键的已知事实",
        priority: 1
      },
      {
        name: "明确区分事实、未知和推断",
        priority: 2
      },
      {
        name: "围绕关键转折点做持续观察",
        priority: 3
      }
    ],
    world_rules: [
      "信息不完整时，结论要保持边界感。",
      "表面现象往往不是决定结果的真正变量。",
      "事件走向通常由结构、关系与阶段共同决定。"
    ]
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
再次强调：
- 只返回一个标准 JSON 对象
- 不要返回 markdown
- 不要返回 \`\`\`json
- 不要返回任何解释
- 所有属性名必须用双引号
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
  return extractJSON(content) as LoomOutput;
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
