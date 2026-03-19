import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { buildLoomUserPrompt, loomSystemPrompt } from "../../../lib/loom-prompt";
import type { LoomInput, LoomOutput } from "../../../types/loom";

const client = new OpenAI({
  apiKey: process.env.MINIMAX_API_KEY,
  baseURL: process.env.MINIMAX_BASE_URL || "https://api.minimax.io/v1"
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

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("模型未返回合法 JSON");
  }
}

function buildFallbackOutput(input: LoomInput): LoomOutput {
  return {
    meta: {
      version: "1.0",
      engine: "flying-spaghetti-loom",
      status: "success"
    },
    event_anchor: {
      event_name: input.event_input.title || "未命名事件",
      time_position: input.event_input.time || "时间未明",
      current_stage: input.event_input.stage_hint || "阶段待判断",
      scene_definition: input.event_input.scene || "场景未明"
    },
    information_state: {
      known_information: input.event_input.known_facts.map((item) => ({
        content: item,
        confidence: 0.9,
        source_type: "user_stated"
      })),
      unknown_information: input.event_input.suspected_unknowns.map((item) => ({
        content: item,
        importance: "high"
      })),
      inferred_information: [
        {
          content: "当前信息不足，以下结论属于方向性推演而非高确定判断",
          basis: "输入字段不完整",
          confidence: 0.65
        }
      ],
      uncertainty_level: "medium"
    },
    actors: [
      {
        name: "用户视角主体",
        role: "事件描述者",
        surface_goal: input.event_input.user_goal || "理解事件",
        real_goal: "降低不确定性并判断下一步",
        short_term_goal: "识别当前结构与风险",
        long_term_goal: "优化结果走向",
        resources: ["已有观察", "事件叙述"],
        constraints: ["信息不完整"]
      }
    ],
    relationship_structure: {
      summary: "当前仅能识别事件存在多变量互动，但关系结构仍需补充信息。",
      relations: [],
      power_structure: {
        explicit_power_holder: "待判断",
        implicit_power_holder: "待判断",
        tension_point: "关键信息不足"
      }
    },
    drivers: [
      {
        name: "信息不完整条件下的结构不确定性",
        type: "core_driver",
        impact: "medium"
      }
    ],
    evolution: {
      timeline: [
        "事件已发生并被用户观察到",
        "用户开始整理已知与未知信息",
        "当前进入结构化判断阶段"
      ],
      current_result: {
        explicit_result: "事件已被识别为需要推演的对象",
        implicit_result: "关键变量仍不完整，需继续补充"
      }
    },
    future_projection: {
      most_likely_outcome: {
        title: "进入进一步澄清阶段",
        description: "用户会继续补充信息，以提高判断准确性。",
        conditions: ["继续收集关键变量"],
        probability_score: 0.6
      },
      second_outcome: {
        title: "维持中度不确定判断",
        description: "在信息不增加的情况下，只能做方向性推演。",
        conditions: ["关键未知项持续缺失"],
        probability_score: 0.3
      },
      extreme_outcome: {
        title: "误判事件真实结构",
        description: "若关键信息长期缺失，后续判断可能偏离。",
        conditions: ["未知项未补齐且直接行动"],
        probability_score: 0.1
      }
    },
    turning_points: [
      {
        name: "是否补充关键主体、关系与资源信息",
        impact: "high"
      }
    ],
    risks: [
      {
        name: "将推断误当事实",
        severity: "high"
      }
    ],
    interventions: [
      {
        name: "优先补充关键主体、目标与约束",
        priority: 1
      }
    ],
    world_rules: [
      "信息不完整时，结论应保持边界感。",
      "事件推演的质量取决于关键变量的完整度。"
    ]
  };
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const input = loomInputSchema.parse(rawBody) as LoomInput;

    const response = await client.chat.completions.create({
      model: "MiniMax-M2.1",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content: loomSystemPrompt
        },
        {
          role: "user",
          content: buildLoomUserPrompt(input)
        }
      ]
    });

    const content = response.choices?.[0]?.message?.content || "";
    const parsed = safeJsonParse(content) as LoomOutput;

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("weave route error:", error);
    return NextResponse.json(
      {
        error: error?.message || "weave_failed"
      },
      { status: 500 }
    );
  }
}
