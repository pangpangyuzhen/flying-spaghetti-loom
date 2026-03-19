"use client";

import Link from "next/link";
import { ArrowLeft, ScrollText } from "lucide-react";

export default function LawsPage() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/result" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            返回推演结果
          </Link>
        </div>

        <div className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            World Rules
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            规律沉淀页
          </h1>
          <p className="mt-4 max-w-4xl text-base text-slate-300 leading-8">
            从单个事件抽取人性规律、关系规律、结构规律与演化规律。
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mt-6">
          {[
            {
              title: "人性规律",
              items: ["高压力下更容易暴露真实优先级", "行为连续性比单次表态更可信"]
            },
            {
              title: "关系规律",
              items: ["表面合作不代表真实信任", "边界不清时，冲突会延期而不是消失"]
            },
            {
              title: "结构规律",
              items: ["资源入口与实际运转核心分离，会造成隐性权力失衡", "表面稳定不等于结构稳定"]
            },
            {
              title: "演化规律",
              items: ["小失衡会在关键节点集中爆发", "真正决定结果的往往是不可替代性"]
            }
          ].map((group) => (
            <div key={group.title} className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center gap-2 text-slate-900 font-semibold">
                <ScrollText className="w-4 h-4" />
                {group.title}
              </div>
              <ul className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 leading-7"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
