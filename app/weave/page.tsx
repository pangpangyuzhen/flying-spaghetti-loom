"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Network, GitBranch, Layers3, Sparkles } from "lucide-react";
import type { LoomInput, LoomOutput } from "../../types/loom";

export default function WeavePage() {
  const [draft, setDraft] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("loom_draft");
    if (raw) {
      setDraft(JSON.parse(raw));
    }
  }, []);

  const knownList = useMemo(() => {
    if (!draft?.known) return [];
    return draft.known.split("\n").map((s: string) => s.trim()).filter(Boolean);
  }, [draft]);

  const unknownList = useMemo(() => {
    if (!draft?.unknown) return [];
    return draft.unknown.split("\n").map((s: string) => s.trim()).filter(Boolean);
  }, [draft]);

  async function handleRunProjection() {
    if (!draft) return;

    setLoading(true);
    setError("");

    const payload: LoomInput = {
      meta: {
        version: "1.0",
        language: "zh-CN",
        request_id: `evt_${Date.now()}`
      },
      event_input: {
        title: draft.title || "未命名事件",
        time: draft.time || "时间未明",
        stage_hint: draft.stage || "",
        scene: draft.scene || "场景未明",
        raw_description: draft.raw || "",
        known_facts: (draft.known || "")
          .split("\n")
          .map((s: string) => s.trim())
          .filter(Boolean),
        suspected_unknowns: (draft.unknown || "")
          .split("\n")
          .map((s: string) => s.trim())
          .filter(Boolean),
        user_goal: draft.goal || "判断这个事件接下来会怎么变",
        domain: draft.domain || "通用事件推演",
        analysis_mode: "standard"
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

      localStorage.setItem("loom_result", JSON.stringify(data as LoomOutput));
      window.location.href = "/result";
    } catch (err: any) {
      setError(err.message || "推演失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            返回输入页
          </Link>

          <button
            onClick={handleRunProjection}
            disabled={loading || !draft}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm text-white disabled:opacity-50"
          >
            {loading ? "正在推演..." : "开始真实推演"}
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-[32px] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white shadow-xl p-8">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            Weaving Process
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            编织过程页
          </h1>
          <p className="mt-4 max-w-4xl text-base text-slate-300 leading-8">
            这里不是直接给答案，而是展示事件如何由已知、未知、推断、关系与驱动力，逐步织成对未来的判断。
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 whitespace-pre-wrap break-words">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
          <div className="xl:col-span-3 space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-sm font-semibold text-emerald-700">已知线</div>
              <ul className="mt-4 space-y-3">
                {knownList.map((item: string, idx: number) => (
                  <li key={idx} className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-sm font-semibold text-amber-700">未知线</div>
              <ul className="mt-4 space-y-3">
                {unknownList.map((item: string, idx: number) => (
                  <li key={idx} className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="xl:col-span-6">
            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                Loom Core View
              </div>
              <h2 className="mt-2 text-2xl font-semibold">织布机主视图</h2>

              <div className="mt-6 rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                <div className="space-y-5">
                  {[
                    ["已知线", "78%", "from-emerald-700 via-emerald-500 to-emerald-300"],
                    ["未知线", "54%", "from-amber-700 via-amber-500 to-amber-300"],
                    ["推断线", "68%", "from-sky-700 via-sky-500 to-sky-300"],
                    ["关系线", "85%", "from-slate-900 via-slate-700 to-slate-400"],
                    ["驱动力", "72%", "from-violet-800 via-violet-600 to-violet-300"]
                  ].map(([label, width, tone]) => (
                    <div key={label}>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-semibold text-slate-800">{label}</span>
                        <span className="text-slate-500">编织中的结构张力</span>
                      </div>
                      <div className="h-4 rounded-full bg-white border border-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${tone}`}
                          style={{ width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-8 gap-2 opacity-80">
                  {Array.from({ length: 56 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-5 rounded-md ${
                        i % 5 === 0
                          ? "bg-slate-300"
                          : i % 5 === 1
                          ? "bg-emerald-100 border border-emerald-200"
                          : i % 5 === 2
                          ? "bg-amber-100 border border-amber-200"
                          : i % 5 === 3
                          ? "bg-sky-100 border border-sky-200"
                          : "bg-white border border-slate-200"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-6 text-sm text-slate-600 leading-7">
                  经线代表已知，断点代表未知，推断线负责补全缺口，关系线决定结构，驱动力决定张力方向。这里看到的不是答案，而是“答案如何被织出来”。
                </p>
              </div>
            </div>
          </div>

          <div className="xl:col-span-3 space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center gap-2 text-slate-900 font-semibold">
                <Layers3 className="w-4 h-4" />
                当前阶段
              </div>
              <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-4 text-sm text-slate-700">
                {draft?.stage || "前转折期"}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center gap-2 text-slate-900 font-semibold">
                <Network className="w-4 h-4" />
                关系结构
              </div>
              <div className="mt-4 space-y-3">
                {[
                  "资源入口与实际运转核心并不重合",
                  "正式位置与实际贡献可能失衡",
                  "表面合作未必等于结构稳定"
                ].map((item) => (
                  <div key={item} className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-700">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
              <div className="flex items-center gap-2 text-slate-900 font-semibold">
                <GitBranch className="w-4 h-4" />
                主导驱动力
              </div>
              <div className="mt-4 space-y-3">
                {[
                  "控制权与执行权分离",
                  "资源入口与实际运转核心失配",
                  "角色正式化压力上升"
                ].map((item) => (
                  <div key={item} className="rounded-2xl bg-violet-50 border border-violet-200 px-4 py-3 text-sm text-violet-700">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
