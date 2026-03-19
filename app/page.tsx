"use client";

import Link from "next/link";
import { useState } from "react";
import { Sparkles, ArrowRight, Layers3, Network, Brain } from "lucide-react";

export default function HomePage() {
  const [title, setTitle] = useState("创业合作中的隐性权力失衡");
  const [time, setTime] = useState("2026-03");
  const [stage, setStage] = useState("前转折期");
  const [scene, setScene] = useState("创业公司内部，股权、资源入口与实际运转核心不一致");
  const [raw, setRaw] = useState(
    "我负责公司交付、管理及内部流程，另外两位合伙人中，一位提供商机线索，另一位几乎不参与实际事务却自认为老板。股权分别为60%和40%，客户资源不在我手中，但我掌握交付能力、内部流程与关键人的信任。我正在考虑启动新平台，并重新梳理组织结构。"
  );
  const [known, setKnown] = useState(
    "我负责公司交付、管理及内部流程\n一位合伙人主要提供商机线索\n另一位合伙人低参与但自认为老板\n客户资源不在我手中\n我掌握交付能力、流程与关键人信任"
  );
  const [unknown, setUnknown] = useState(
    "资源提供方是否愿意让渡真实管理权\n低参与合伙人在利益重分配时的阻力强度\n关键客户是否会跟随我"
  );
  const [goal, setGoal] = useState("判断这个合作接下来会怎么变，我该怎么做");
  const [domain, setDomain] = useState("创业/组织/关系");

  function saveDraft() {
    const payload = {
      title,
      time,
      stage,
      scene,
      raw,
      known,
      unknown,
      goal,
      domain
    };
    localStorage.setItem("loom_draft", JSON.stringify(payload));
    window.location.href = "/weave";
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <section className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8">
          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium">
            Flying Spaghetti Loom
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
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
          <div className="xl:col-span-4 space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                Input Workspace
              </div>
              <h2 className="mt-2 text-2xl font-semibold">事件输入工作台</h2>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">事件名称</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">时间</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">阶段提示</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">场景</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={scene}
                    onChange={(e) => setScene(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">领域</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">事件原文</label>
                  <textarea
                    rows={8}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={raw}
                    onChange={(e) => setRaw(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">已知事实（每行一条）</label>
                  <textarea
                    rows={6}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={known}
                    onChange={(e) => setKnown(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">怀疑未知（每行一条）</label>
                  <textarea
                    rows={5}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={unknown}
                    onChange={(e) => setUnknown(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">你最想推什么</label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  />
                </div>

                <button
                  onClick={saveDraft}
                  className="w-full rounded-2xl bg-slate-900 text-white py-3 font-medium hover:bg-slate-800 inline-flex items-center justify-center gap-2"
                >
                  开始编织 <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="xl:col-span-8 space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                Product Overview
              </div>
              <h2 className="mt-2 text-2xl font-semibold">完整产品流程</h2>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  [Sparkles, "输入事件", "收集现实材料与主观判断"],
                  [Layers3, "信息分层", "分清已知、未知与推断"],
                  [Network, "编织过程", "让结构与关系可视化"],
                  [Brain, "推演结果", "看未来走向、风险与干预点"]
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
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Link href="/weave" className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6 hover:shadow-md transition">
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                  Core Feature
                </div>
                <h3 className="mt-2 text-xl font-semibold">编织过程页</h3>
                <p className="mt-3 text-sm text-slate-600 leading-7">
                  看见已知线、未知线、推断线、关系线和驱动力如何交织成结构。
                </p>
              </Link>

              <Link href="/result" className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6 hover:shadow-md transition">
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                  Projection
                </div>
                <h3 className="mt-2 text-xl font-semibold">推演结果页</h3>
                <p className="mt-3 text-sm text-slate-600 leading-7">
                  看到最可能结果、第二结果、极端结果、风险点和干预点。
                </p>
              </Link>

              <Link href="/laws" className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6 hover:shadow-md transition">
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                  Laws
                </div>
                <h3 className="mt-2 text-xl font-semibold">规律沉淀页</h3>
                <p className="mt-3 text-sm text-slate-600 leading-7">
                  从单次事件提炼出可复用的人性、关系、结构与演化规律。
                </p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
