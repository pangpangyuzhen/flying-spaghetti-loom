"use client";

import Link from "next/link";
import { ArrowLeft, Archive } from "lucide-react";

export default function ArchivePage() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            返回首页
          </Link>
        </div>

        <div className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            Archive Library
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            事件档案库
          </h1>
          <p className="mt-4 max-w-4xl text-base text-slate-300 leading-8">
            把单次事件分析沉淀成长期认知，可回看、可比较、可形成连续事件时间线。
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
          {[
            {
              tag: "创业 / 组织",
              title: "创业合作中的隐性权力失衡",
              stage: "前转折期",
              result: "大概率进入角色明确化前的短期僵持"
            },
            {
              tag: "关系 / 边界",
              title: "关系中的边界受损与信任滑坡",
              stage: "升温期",
              result: "若不修复边界，后续会进入低信任状态"
            },
            {
              tag: "投资 / 风险",
              title: "高仓位持股者在预期分歧中的决策摇摆",
              stage: "转折期",
              result: "关键财报节点前波动显著放大"
            }
          ].map((item) => (
            <div key={item.title} className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                  {item.tag}
                </span>
                <Archive className="w-4 h-4 text-slate-400" />
              </div>

              <h3 className="mt-4 text-xl font-semibold leading-8">{item.title}</h3>

              <div className="mt-4 inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700">
                {item.stage}
              </div>

              <p className="mt-4 text-sm text-slate-600 leading-7">
                {item.result}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
