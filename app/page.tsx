"use client";

import { useState } from "react";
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

export default function HomePage() {
  const [input, setInput] = useState<LoomInput>(initialInput);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LoomOutput | null>(null);
  const [error, setError] = useState("");

  async function handleWeave() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/weave", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(input)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "请求失败");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "编织失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="rounded-3xl bg-slate-900 text-white p-8 mb-6">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Flying Spaghetti Loom
          </div>
          <h1 className="mt-3 text-4xl font-semibold">飞天意大利面神的织布机</h1>
          <p className="mt-3 text-slate-300 leading-7">
            不完全信息下的事件推演系统。左边输入事件，右边输出编织结果。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-2xl font-semibold">输入事件</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">事件名称</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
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
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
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
                <label className="block text-sm font-medium mb-2">场景</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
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
                <label className="block text-sm font-medium mb-2">事件原文</label>
                <textarea
                  rows={10}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  value={input.event_input.raw_description}
                  onChange={(e) =>
                    setInput({
                      ...input,
                      event_input: { ...input.event_input, raw_description: e.target.value }
                    })
                  }
                />
              </div>

              <button
                onClick={handleWeave}
                disabled={loading}
                className="w-full rounded-2xl bg-slate-900 text-white py-3 font-medium disabled:opacity-50"
              >
                {loading ? "正在编织..." : "开始编织"}
              </button>

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-sm">
                  {error}
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-2xl font-semibold">编织结果</h2>

            {!result ? (
              <div className="mt-6 text-slate-500 leading-7">
                还没有结果。点击左侧“开始编织”后，这里会显示：
                <br />- 已知 / 未知 / 推断
                <br />- 主体与关系结构
                <br />- 当前阶段
                <br />- 最可能结果
                <br />- 风险点与干预点
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                <div>
                  <div className="text-sm uppercase tracking-[0.16em] text-slate-500">
                    事件定锚
                  </div>
                  <div className="mt-2 text-xl font-semibold">
                    {result.event_anchor.event_name}
                  </div>
                  <div className="mt-2 text-sm text-slate-600">
                    阶段：{result.event_anchor.current_stage}
                  </div>
                  <div className="text-sm text-slate-600">
                    场景：{result.event_anchor.scene_definition}
                  </div>
                </div>

                <div>
                  <div className="text-sm uppercase tracking-[0.16em] text-slate-500">
                    信息状态
                  </div>
                  <div className="mt-2 text-sm text-slate-700">
                    不确定性：{result.information_state.uncertainty_level}
                  </div>
                  <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-slate-600">
                    {result.information_state.inferred_information.map((item, idx) => (
                      <li key={idx}>{item.content}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-sm uppercase tracking-[0.16em] text-slate-500">
                    最可能结果
                  </div>
                  <div className="mt-2 font-semibold">
                    {result.future_projection.most_likely_outcome.title}
                  </div>
                  <div className="mt-2 text-sm text-slate-600 leading-7">
                    {result.future_projection.most_likely_outcome.description}
                  </div>
                </div>

                <div>
                  <div className="text-sm uppercase tracking-[0.16em] text-slate-500">
                    风险点
                  </div>
                  <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-slate-600">
                    {result.risks.map((item, idx) => (
                      <li key={idx}>{item.name}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-sm uppercase tracking-[0.16em] text-slate-500">
                    干预点
                  </div>
                  <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-slate-600">
                    {result.interventions.map((item, idx) => (
                      <li key={idx}>{item.name}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
