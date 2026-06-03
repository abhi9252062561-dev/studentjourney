"use client";

import { useState } from "react";
import { Brain, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { defaultStudent } from "@/lib/config";
import { demoInsight } from "@/lib/demo-data";

type Insight = typeof demoInsight & {
  emotionalPatterns?: string[];
  attentionTrends?: string[];
  confidenceSignals?: string[];
};

export default function InsightsPage() {
  const [insight, setInsight] = useState<Insight>(demoInsight);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function generateInsight() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/insights/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ studentId: defaultStudent.id })
      });
      const data = (await response.json()) as Insight;
      setInsight(data);
      setMessage("Monthly summary refreshed.");
    } catch {
      setMessage("Could not generate a new summary. Showing the demo insight.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="AI insights" eyebrow="Monthly summary">
      <section className="soft-card mb-5 overflow-hidden rounded-[2.25rem] p-5">
        <div className="rounded-[1.8rem] bg-gradient-to-br from-violet-200 via-orange-100 to-emerald-100 p-5">
          <Brain className="mb-5 h-10 w-10 text-violet-700" />
          <p className="text-sm font-black uppercase tracking-[0.2em] text-violet-700">
            {insight.month}
          </p>
          <h2 className="mt-2 text-3xl font-black leading-tight tracking-[-0.05em] text-stone-950">
            Developmental observations for {insight.studentName}
          </h2>
          <p className="mt-4 text-base font-semibold leading-7 text-stone-700">
            {insight.summary}
          </p>
        </div>
      </section>

      <button
        onClick={generateInsight}
        disabled={loading}
        className="tap-target mb-5 flex w-full items-center justify-center gap-3 rounded-full bg-stone-950 px-5 py-4 text-base font-black text-white shadow-xl shadow-stone-300 disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate monthly summary"}
        <RefreshCw className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
      </button>

      {message ? (
        <p className="mb-5 rounded-3xl bg-white/80 p-3 text-center text-sm font-black text-stone-600">
          {message}
        </p>
      ) : null}

      <div className="space-y-4">
        <InsightList title="Strengths noticed" items={insight.strengths} icon="💪" />
        <InsightList title="Recurring interests" items={insight.recurringInterests} icon="🔎" />
        <InsightList title="Emotional patterns" items={insight.emotionalPatterns || []} icon="🌤️" />
        <InsightList title="Attention trends" items={insight.attentionTrends || []} icon="🎯" />
        <InsightList
          title="Confidence signals"
          items={insight.confidenceSignals || []}
          icon="🌟"
        />
        <InsightList
          title="Suggested exposure areas"
          items={insight.exposureSuggestions}
          icon="🧭"
        />
      </div>

      <div className="mt-5 flex gap-3 rounded-[1.75rem] bg-white/75 p-4 text-sm font-bold leading-6 text-stone-600 shadow-lg shadow-orange-100">
        <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />
        <p>{insight.guardrail}</p>
      </div>
    </AppShell>
  );
}

function InsightList({ title, items, icon }: { title: string; items: string[]; icon: string }) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="soft-card rounded-[1.75rem] p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <h3 className="text-lg font-black tracking-[-0.03em] text-stone-950">{title}</h3>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item} className="flex gap-2 rounded-2xl bg-white/70 p-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <p className="text-sm font-semibold leading-6 text-stone-600">{item}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
