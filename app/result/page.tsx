"use client";

import Link from "next/link";
import { ArrowLeft, AlertTriangle, Compass, GitBranch } from "lucide-react";

export default function ResultPage() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/weave" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            返回编织过程
          </Link>
        </div>

        <div className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            Projection Result
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            推演结果页
          </h1>
          <p className="mt-4 max-w-4xl text-base text-slate-300 leading-8">
            输出最可能结果、第二结果、极端结果，以及关键转折点、风险点和最值得干预的变量。
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
          {[
            ["最可能结果", "若现状维持不变，事件会进入表面稳定、内部失衡持续加剧的阶段。"],
            ["第二可能结果", "若主动推动重构，短期冲突增加，但中长期可能形成新均衡。"],
            ["极端结果", "若利益与控制权始终无法重构，关系或合作可能走向分裂。"]
          ].map(([title, desc], idx) => (
            <div key={title} className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div className="text-xl font-semibold">{title}</div>
                <div className="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-sm font-semibold">
                  {idx + 1}
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 leading-7">{desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
          <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <GitBranch className="w-4 h-4" />
              关键转折点
            </div>
            <div className="mt-4 space-y-3">
              {[
                "角色是否正式明确",
                "收益分配是否重构",
                "关键资源是否发生转移"
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <AlertTriangle className="w-4 h-4" />
              风险点
            </div>
            <div className="mt-4 space-y-3">
              {[
                "长期责任与权力不对等",
                "低贡献角色在利益分配时放大阻力",
                "平台归属不清导致未来撕裂"
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <Compass className="w-4 h-4" />
              干预点
            </div>
            <div className="mt-4 space-y-3">
              {[
                "先制度化职责与边界",
                "将能力沉淀成可迁移资产",
                "明确收益与控制权映射关系"
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
