"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Network,
  Brain,
  AlertTriangle,
  Compass,
  GitBranch,
  ScrollText,
  Layers3
} from "lucide-react";
import type { LoomInput, LoomOutput } from "../types/loom";

const initialInput: LoomInput = {
  meta: {
    version: "1.0",
    language: "zh-CN",
    request_id: "evt_001"
  },
  event_input: {
    title: "创业合作中的隐性权力失衡",
    time: "2026-03",
    stage_hint: "前转折期",
    scene: "创业公司内部，股权、资源入口与实际运转核心不一致",
    raw_description:
      "我负责公司交付、管理及内部流程，另外两位合伙人中，一位提供商机线索，另一位几乎不参与实际事务却自认为老板。股权分别为60%和40%，客户资源不在我手中，但我掌握交付能力、内部流程与关键人的信任。我正在考虑启动新平台，并重新梳理组织结构。",
    known_facts: [
      "我负责公司交付、管理及内部流程",
      "一位合伙人主要提供商机线索",
      "另一位合伙人低参与但自认为老板",
      "客户资源不在我手中",
      "我掌握交付能力、流程与关键人信任"
    ],
    suspected_unknowns: [
      "资源提供方是否愿意让渡真实管理权",
      "低参与合伙人在利益重分配时的阻力强度",
      "关键客户是否会跟随我"
    ],
    user_goal: "判断这个合作接下来会怎么变，我该怎么做",
    domain: "创业/组织/关系",
    analysis_mode: "standard"
  }
};

function Card({
  title,
  subtitle,
  children,
  right
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
            {subtitle || "Flying Spaghetti Loom"}
          </div>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h3>
        </div>
        {right}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Pill({
  children,
  tone = "default"
}: {
  children: React.ReactNode;
  tone?: "default" | "blue" | "amber" | "emerald" | "rose";
}) {
  const tones = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-sky-50 text-sky-700 border-sky-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200"
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export default function HomePage() {
  const [input, setInput] = useState<LoomInput>(initialInput);
  const [knownFactsText, setKnownFactsText] = useState(
    initialInput.event_input.known_facts.join("\n")
  );
  const [unknownsText, setUnknownsText] = useState(
    initialInput.event_input.suspected_unknowns.join("\n")
  );
  const [userGoalText, setUserGoalText] = useState(
    initialInput.event_input.user_goal
  );
  const [domainText, setDomainText] = useState(initialInput.event_input.domain);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LoomOutput | null>(null);
  const [error, setError] = useState("");

  async function handleWeave() {
    setLoading(true);
    setError("");
    setResult(null);

    const payload: LoomInput = {
      ...input,
      meta: {
        ...input.meta,
        request_id: `evt_${Date.now()}`
      },
      event_input: {
        ...input.event_input,
        known_facts: knownFactsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        suspected_unknowns: unknownsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        user_goal: userGoalText.trim() || "判断这个事件接下来会怎么变",
        domain: domainText.trim() || "通用事件推演"
      }
    };

    try {
      const res = await fetch("/api/weave", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.error ||
            data?.debug?.errorMessage ||
            JSON.stringify(data?.debug || {}) ||
            "请求失败"
        );
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "编织失败");
    } finally {
      setLoading(false);
    }
  }

  const summary = useMemo(() => {
    if (!result) return null;
    return {
      stage: result.event_anchor.current_stage,
      uncertainty: result.information_state.uncertainty_level,
      mostLikely: result.future_projection.most_likely_outcome.title
    };
  }, [result]);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Pill>Flying Spaghetti Loom</Pill>
            <Pill tone="amber">V1.0版</Pill>
          </div>

          <h1 className="mt-5 text-4xl lg:text-6xl font-semibold tracking-tight leading-tight">
            飞天意大利面神的织布机
          </h1>

          <p className="mt-4 max-w-4xl text-base text-slate-300 leading-8">
            一个把现实事件拆成已知、未知、经验推断、关系结构与演化路径，再输出未来变化判断、风险点、转折点与规律沉淀的认知产品。
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              ["输入事件", "投喂混乱现实"],
              ["信息分层", "已知 / 未知 / 推断"],
              ["关系编织", "主体 / 资源 / 约束"],
              ["未来推演", "阶段 / 结果 / 干预点"]
            ].map(([t, d]) => (
              <div
                key={t}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="text-sm font-semibold">{t}</div>
                <div className="mt-2 text-sm text-slate-300">{d}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
          <div className="xl:col-span-4">
            <Card title="事件输入工作台" subtitle="Input Workspace">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">事件名称</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={input.event_input.title}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        event_input: { ...input.event_input, title: e.target.value }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">时间</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={input.event_input.time}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        event_input: { ...input.event_input, time: e.target.value }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">阶段提示</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={input.event_input.stage_hint || ""}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        event_input: {
                          ...input.event_input,
                          stage_hint: e.target.value
                        }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">场景</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={input.event_input.scene}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        event_input: { ...input.event_input, scene: e.target.value }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">领域</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={domainText}
                    onChange={(e) => setDomainText(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">事件原文</label>
                  <textarea
                    rows={8}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={input.event_input.raw_description}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        event_input: {
                          ...input.event_input,
                          raw_description: e.target.value
                        }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    已知事实（每行一条）
                  </label>
                  <textarea
                    rows={6}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={knownFactsText}
                    onChange={(e) => setKnownFactsText(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    怀疑未知（每行一条）
                  </label>
                  <textarea
                    rows={5}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={unknownsText}
                    onChange={(e) => setUnknownsText(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">你最想推什么</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={userGoalText}
                    onChange={(e) => setUserGoalText(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleWeave}
                  disabled={loading}
                  className="w-full rounded-2xl bg-slate-900 text-white py-3 font-medium hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading ? "正在编织..." : "开始编织"}
                </button>

                {error && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 whitespace-pre-wrap break-words">
                    {error}
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="xl:col-span-8 space-y-6">
            <Card
              title="推演总览"
              subtitle="Result Overview"
              right={
                summary ? (
                  <div className="flex flex-wrap gap-2">
                    <Pill tone="blue">阶段：{summary.stage}</Pill>
                    <Pill tone="amber">不确定性：{summary.uncertainty}</Pill>
                    <Pill tone="emerald">{summary.mostLikely}</Pill>
                  </div>
                ) : null
              }
            >
              {!result ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    [Sparkles, "信息状态", "已知 / 未知 / 推断"],
                    [Network, "关系结构", "主体、权力、约束"],
                    [Brain, "未来推演", "最可能结果排序"],
                    [ScrollText, "规律沉淀", "从事件长出规则"]
                  ].map(([Icon, title, desc]: any) => (
                    <div
                      key={title}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-slate-700" />
                      </div>
                      <div className="mt-4 text-lg font-semibold">{title}</div>
                      <div className="mt-2 text-sm text-slate-600 leading-7">{desc}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center gap-2 text-slate-900 font-semibold">
                        <Layers3 className="w-4 h-4" />
                        事件定锚
                      </div>
                      <div className="mt-3 text-lg font-semibold">
                        {result.event_anchor.event_name}
                      </div>
                      <div className="mt-2 text-sm text-slate-600 leading-7">
                        {result.event_anchor.scene_definition}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center gap-2 text-slate-900 font-semibold">
                        <Network className="w-4 h-4" />
                        信息状态
                      </div>
                      <div className="mt-3 text-sm text-slate-600">
                        不确定性：{result.information_state.uncertainty_level}
                      </div>
                      <div className="mt-3 text-sm text-slate-600 leading-7">
                        已知 {result.information_state.known_information.length} 项，
                        未知 {result.information_state.unknown_information.length} 项，
                        推断 {result.information_state.inferred_information.length} 项。
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center gap-2 text-slate-900 font-semibold">
                        <Brain className="w-4 h-4" />
                        最可能结果
                      </div>
                      <div className="mt-3 text-lg font-semibold">
                        {result.future_projection.most_likely_outcome.title}
                      </div>
                      <div className="mt-2 text-sm text-slate-600 leading-7">
                        {result.future_projection.most_likely_outcome.description}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
                    <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                        Information State
                      </div>
                      <h4 className="mt-2 text-xl font-semibold">已知 / 未知 / 推断</h4>

                      <div className="mt-5 space-y-5">
                        <div>
                          <div className="text-sm font-semibold text-emerald-700">已知</div>
                          <ul className="mt-2 space-y-2 list-disc pl-5 text-sm text-slate-600 leading-6">
                            {result.information_state.known_information.map((item, idx) => (
                              <li key={idx}>{item.content}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="text-sm font-semibold text-amber-700">未知</div>
                          <ul className="mt-2 space-y-2 list-disc pl-5 text-sm text-slate-600 leading-6">
                            {result.information_state.unknown_information.map((item, idx) => (
                              <li key={idx}>{item.content}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="text-sm font-semibold text-sky-700">经验推断</div>
                          <ul className="mt-2 space-y-2 list-disc pl-5 text-sm text-slate-600 leading-6">
                            {result.information_state.inferred_information.map((item, idx) => (
                              <li key={idx}>{item.content}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                        Future Projection
                      </div>
                      <h4 className="mt-2 text-xl font-semibold">结果排序</h4>

                      <div className="mt-5 space-y-4">
                        {[
                          result.future_projection.most_likely_outcome,
                          result.future_projection.second_outcome,
                          result.future_projection.extreme_outcome
                        ].map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="font-semibold">{item.title}</div>
                              <Pill>{item.probability_score}</Pill>
                            </div>
                            <div className="mt-2 text-sm text-slate-600 leading-7">
                              {item.description}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-2 text-slate-900 font-semibold">
                        <GitBranch className="w-4 h-4" />
                        关键转折点
                      </div>
                      <ul className="mt-4 space-y-3">
                        {result.turning_points.map((item, idx) => (
                          <li
                            key={idx}
                            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                          >
                            {item.name}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-2 text-slate-900 font-semibold">
                        <AlertTriangle className="w-4 h-4" />
                        风险点与干预点
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4">
                        <div>
                          <div className="text-sm font-semibold text-rose-700">风险点</div>
                          <ul className="mt-2 space-y-2">
                            {result.risks.map((item, idx) => (
                              <li
                                key={idx}
                                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                              >
                                {item.name}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="text-sm font-semibold text-emerald-700">干预点</div>
                          <ul className="mt-2 space-y-2">
                            {result.interventions.map((item, idx) => (
                              <li
                                key={idx}
                                className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                              >
                                {item.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold">
                      <Compass className="w-4 h-4" />
                      沉淀出的世界规律
                    </div>
                    <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {result.world_rules.map((rule, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 leading-7"
                        >
                          {rule}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
