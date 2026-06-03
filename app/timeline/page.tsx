"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Camera, Medal, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { defaultStudent } from "@/lib/config";
import { demoTimeline, type TimelineItem } from "@/lib/demo-data";
import { getLocalTimelineItems } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

function iconFor(kind: TimelineItem["kind"]) {
  if (kind === "upload") return Camera;
  if (kind === "insight") return Sparkles;
  if (kind === "achievement") return Medal;
  return BookOpen;
}

function monthGroup(date: string) {
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(date));
}

export default function TimelinePage() {
  const [items, setItems] = useState<TimelineItem[]>(demoTimeline);

  useEffect(() => {
    async function load() {
      const localItems = getLocalTimelineItems();
      const supabase = createClient();

      if (!supabase) {
        setItems([...localItems, ...demoTimeline]);
        return;
      }

      const [responses, uploads, insights] = await Promise.all([
        supabase
          .from("parent_responses")
          .select("id, response, created_at")
          .eq("student_id", defaultStudent.id)
          .order("created_at", { ascending: false })
          .limit(60),
        supabase
          .from("uploaded_evidence")
          .select("id, type, notes, uploaded_at")
          .eq("student_id", defaultStudent.id)
          .order("uploaded_at", { ascending: false })
          .limit(60),
        supabase
          .from("ai_insights")
          .select("id, summary, month")
          .eq("student_id", defaultStudent.id)
          .order("month", { ascending: false })
          .limit(12)
      ]);

      const remoteItems: TimelineItem[] = [
        ...(responses.data || []).map((item) => ({
          id: item.id,
          kind: "reflection" as const,
          title: "Weekly observation",
          body: item.response,
          date: item.created_at,
          accent: "from-orange-200 to-amber-100"
        })),
        ...(uploads.data || []).map((item) => ({
          id: item.id,
          kind: "upload" as const,
          title: `${item.type} uploaded`,
          body: item.notes || "New growth evidence added.",
          date: item.uploaded_at,
          accent: "from-emerald-200 to-lime-100"
        })),
        ...(insights.data || []).map((item) => ({
          id: item.id,
          kind: "insight" as const,
          title: `${item.month} AI summary`,
          body: item.summary,
          date: new Date().toISOString(),
          accent: "from-violet-200 to-fuchsia-100"
        }))
      ];

      setItems([...remoteItems, ...localItems, ...demoTimeline]);
    }

    load();
  }, []);

  const grouped = useMemo(() => {
    return items
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .reduce<Record<string, TimelineItem[]>>((acc, item) => {
        const key = monthGroup(item.date);
        acc[key] = [...(acc[key] || []), item];
        return acc;
      }, {});
  }, [items]);

  return (
    <AppShell title="Timeline" eyebrow="Structured memories">
      <section className="soft-card mb-5 rounded-[2.25rem] p-5">
        <h2 className="text-3xl font-black leading-tight tracking-[-0.05em] text-stone-950">
          Ishvi&apos;s story, one signal at a time.
        </h2>
        <p className="mt-3 text-base font-semibold leading-7 text-stone-500">
          Weekly reflections, uploads, achievements, and AI summaries become a memory-oriented
          chronology.
        </p>
      </section>

      <section className="space-y-7">
        {Object.entries(grouped).map(([month, monthItems]) => (
          <div key={month}>
            <div className="sticky top-2 z-10 mb-3 inline-flex rounded-full bg-stone-950 px-4 py-2 text-sm font-black text-white shadow-lg shadow-stone-200">
              {month}
            </div>

            <div className="relative space-y-3 pl-4 before:absolute before:bottom-4 before:left-[1.65rem] before:top-4 before:w-px before:bg-orange-200">
              {monthItems.map((item) => {
                const Icon = iconFor(item.kind);

                return (
                  <article key={item.id} className="relative pl-10">
                    <div
                      className={`absolute left-0 top-4 grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br ${item.accent} text-stone-800 shadow-lg shadow-orange-100`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="soft-card rounded-[1.75rem] p-4">
                      <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-orange-500">
                        {item.kind}
                      </p>
                      <h3 className="text-lg font-black tracking-[-0.03em] text-stone-950">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm font-semibold leading-6 text-stone-600">
                        {item.body}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </AppShell>
  );
}
