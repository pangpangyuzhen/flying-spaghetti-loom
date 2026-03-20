"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, AlertTriangle, Compass, GitBranch } from "lucide-react";
import type { LoomOutput } from "../../types/loom";

function safeReadJson(key: string) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

function isValidLoomOutput(data: any): data is LoomOutput {
  return !!(
    data &&
    data.event_anchor &&
    data.information_state &&
    data.future_projection &&
    data.future_projection.most_likely_outcome &&
    data.future_projection.second_outcome &&
    data.future_projection.extreme_outcome &&
    Array.isArray(data.turning_points) &&
    Array.isArray(data.risks) &&
    Array.isArray(data.interventions) &&
    Array.isArray(data.world_rules)
  );
}

export default function ResultPage() {
  const [result, setResult] = useState<LoomOutput | null>(null);
  const [rawResult, setRawResult] = useState<any>(null);

  useEffect(() => {
    const raw = safeReadJson("loom_result_raw");
    const parsed = safeReadJson("loom_result");

    setRawResult(raw);

    if (isValidLoomOutput(parsed)) {
      setResult(parsed);
    } else {
      setResult(null);
    }
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/weave"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
          >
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

        {!result ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-[28px] border border-amber-200 bg-amber-50 shadow-sm p-8 text-amber-800">
              当前没有可用的标准推演结果。下面展示的是接口原始返回，方便定位问题。
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-xl font-semibold">接口原始返回</div>
              <pre className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-700 leading-7">
                {rawResult ? JSON.stringify(rawResult, null, 2) : "没有读取到 loom_result_raw"}
              </pre>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
              {[
                result.future_projection.most_likely_outcome,
                result.future_projection.second_outcome,
                result.future_projection.extreme_outcome
              ].map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-semibold">{item.title}</div>
                    <div className="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-sm font-semibold">
                      {idx + 1}
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600 leading-7">
                    {item.description}
                  </p>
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
                  {result.turning_points.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                    >
                      {item.name}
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
                  {result.risks.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                    >
                      {item.name}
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
                  {result.interventions.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                    >
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6 mt-6">
              <div className="text-xl font-semibold">世界规律</div>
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
          </>
        )}
      </div>
    </main>
  );
}
