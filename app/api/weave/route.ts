import { NextResponse } from "next/server";
import { z } from "zod";
import type { LoomInput, LoomOutput } from "../../../types/loom";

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
      known_information: input.event_input.known_facts.map((item) => ({
        content: item,
        confidence: 0.92,
        source_type: "user_stated"
      })),
      unknown_information: input.event_input.suspected_unknowns.map((item) => ({
        content: item,
        importance: "high"
      })),
      inferred_information: [
        {
          content: "当前组织的真实权力正在向实际运转核心集中，但这种集中尚未被制度化。",
          basis: "行为连续性 + 结构位置",
          confidence: 0.81
        },
        {
          content: "下一次明显冲突大概率会发生在角色、收益或平台归属被正式定义的时候。",
          basis: "类似事件经验 + 利益重分配规律",
          confidence: 0.76
        },
        {
          content: "表面合作仍会持续一段时间，但结构失衡会先于关系破裂出现。",
          basis: "组织失衡演化模式",
          confidence: 0.74
        }
      ],
      uncertainty_level: "medium"
    },
    actors: [
      {
        name: "你",
        role: "核心交付者 / 实际运营者",
        surface_goal: "稳定交付与优化组织结构",
        real_goal: "争取真实控制力与制度化位置",
        short_term_goal: "稳住当前局面并梳理边界",
        long_term_goal: "形成可掌控的平台与结构主导权",
        resources: [
          "交付能力",
          "内部流程掌握",
          "关键人信任",
          "新平台构想"
        ],
        constraints: [
          "客户资源不在手中",
          "正式股权位置弱势",
          "短期仍需协同"
        ]
      },
      {
        name: "资源入口合伙人",
        role: "商机提供者 / 对外资源入口",
        surface_goal: "继续推动业务合作",
        real_goal: "维持资源主导权与结构上风",
        short_term_goal: "保持当前位置不被削弱",
        long_term_goal: "维持资源控制与收益优势",
        resources: [
          "客户线索",
          "业务入口",
          "外部叙事权"
        ],
        constraints: [
          "内部交付与管理控制力不足"
        ]
      },
      {
        name: "低参与合伙人",
        role: "名义角色 / 低贡献参与者",
        surface_goal: "维持现有身份位置",
        real_goal: "保住收益资格与存在感",
        short_term_goal: "避免角色被边缘化",
        long_term_goal: "继续占据名义位置",
        resources: [
          "既有身份位置"
        ],
        constraints: [
          "缺少高不可替代性贡献"
        ]
      }
    ],
    relationship_structure: {
      summary: "资源入口、名义权力与实际运转核心分离，导致隐性权力失衡不断累积。",
      relations: [
        {
          from: "你",
          to: "资源入口合伙人",
          type: "dependence_and_tension",
          description: "你依赖其业务入口，但对方依赖你的交付能力，双方互相需要却不对等。"
        },
        {
          from: "你",
          to: "低参与合伙人",
          type: "position_conflict",
          description: "对方占据名义位置，但缺少实际贡献，未来在身份与收益分配上容易出现冲突。"
        },
        {
          from: "资源入口合伙人",
          to: "低参与合伙人",
          type: "structural_tolerance",
          description: "当前结构对低参与角色有容忍度，但这种容忍度会在重组期被重新评估。"
        }
      ],
      power_structure: {
        explicit_power_holder: "资源入口合伙人 / 既有股权与资源入口",
        implicit_power_holder: "你 / 实际运转核心",
        tension_point: "权力、责任与收益映射不一致"
      }
    },
    drivers: [
      {
        name: "控制权与执行权分离",
        type: "core_driver",
        impact: "high"
      },
      {
        name: "资源入口与实际运转核心失配",
        type: "structural_driver",
        impact: "high"
      },
      {
        name: "角色正式化压力上升",
        type: "trigger_driver",
        impact: "medium"
      }
    ],
    evolution: {
      timeline: [
        "你逐渐承担越来越多交付、管理与内部流程职责。",
        "实际运转开始向你集中，但正式结构没有同步变化。",
        "表面合作继续存在，隐性失衡逐渐累积。",
        "随着新平台与组织梳理动作出现，结构问题开始被显性化。",
        "当前事件进入前转折期，下一阶段取决于角色和收益如何正式定义。"
      ],
      current_result: {
        explicit_result: "合作关系仍在继续，组织表面保持运转。",
        implicit_result: "真实权力、责任与收益之间已经出现明显错位。"
      }
    },
    future_projection: {
      most_likely_outcome: {
        title: "进入僵持期",
        description: "若现状维持不变，组织会继续表面合作，但内部失衡逐渐加重，责任与权力仍不匹配。",
        conditions: [
          "角色边界不清",
          "收益分配未重构",
          "资源入口依赖持续存在"
        ],
        probability_score: 0.62
      },
      second_outcome: {
        title: "进入重组期",
        description: "若你主动推动组织重构，短期冲突会增加，但中长期可能形成新的结构均衡。",
        conditions: [
          "明确职责与边界",
          "争取制度化位置",
          "把交付能力沉淀成可迁移资产"
        ],
        probability_score: 0.28
      },
      extreme_outcome: {
        title: "走向分裂",
        description: "若利益、角色与控制权长期无法重构，合作关系最终会走向分裂与独立重组。",
        conditions: [
          "平台归属无法厘清",
          "利益冲突公开化",
          "信任进一步下降"
        ],
        probability_score: 0.1
      }
    },
    turning_points: [
      {
        name: "是否正式明确角色与职位",
        impact: "high"
      },
      {
        name: "下一轮收益分配如何定义",
        impact: "high"
      },
      {
        name: "关键客户与关键人站队是否变化",
        impact: "high"
      }
    ],
    risks: [
      {
        name: "长期责任与权力不对等",
        severity: "high"
      },
      {
        name: "低贡献角色在收益分配时放大阻力",
        severity: "medium"
      },
      {
        name: "平台归属不清导致未来撕裂",
        severity: "high"
      }
    ],
    interventions: [
      {
        name: "先制度化你的职责与边界",
        priority: 1
      },
      {
        name: "将交付体系沉淀为可迁移资产",
        priority: 2
      },
      {
        name: "明确收益与控制权映射关系",
        priority: 3
      }
    ],
    world_rules: [
      "当资源入口与实际运转核心分离时，组织会出现隐性权力失衡。",
      "表面稳定不代表结构稳定，很多冲突只是被延后而不是消失。",
      "真正决定未来走向的，不是情绪，而是谁掌握可替代性最低的能力。"
    ]
  };
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const input = loomInputSchema.parse(rawBody) as LoomInput;

    return NextResponse.json(buildMockOutput(input));
  } catch (error: any) {
    return NextResponse.json(
      {
        meta: {
          version: "1.0",
          engine: "flying-spaghetti-loom-mock",
          status: "error"
        },
        error: error?.message || "mock_weave_failed"
      },
      { status: 500 }
    );
  }
}
