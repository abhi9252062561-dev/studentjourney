import Link from "next/link";
import { ArrowRight, CalendarHeart, Camera, Sparkles, TimerReset } from "lucide-react";
import { AppShell } from "@/components/app-shell";

const focusCards = [
  {
    title: "Weekly reflection",
    body: "Six warm prompts, one card at a time.",
    href: "/weekly-checkin",
    icon: TimerReset,
    color: "bg-orange-500 text-white"
  },
  {
    title: "Add evidence",
    body: "Photos, drawings, certificates, reports.",
    href: "/upload",
    icon: Camera,
    color: "bg-emerald-500 text-white"
  }
];

export default function DashboardPage() {
  return (
    <AppShell title="Good afternoon" eyebrow="Ishvi Growth Journey">
      <section className="soft-card mb-5 overflow-hidden rounded-[2.25rem] p-5">
        <div className="rounded-[1.75rem] bg-gradient-to-br from-orange-200 via-amber-100 to-violet-200 p-5">
          <div className="mb-7 flex items-start justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-700">
                This week
              </p>
              <h2 className="mt-2 text-3xl font-black leading-none tracking-[-0.05em] text-stone-950">
                What did Ishvi show you?
              </h2>
            </div>
            <span className="text-4xl">✨</span>
          </div>
          <Link
            href="/weekly-checkin"
            className="tap-target inline-flex w-full items-center justify-center gap-3 rounded-full bg-stone-950 px-5 py-4 text-base font-black text-white shadow-xl shadow-stone-300"
          >
            Start 3-minute check-in
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-[1.75rem] bg-white/75 p-4 shadow-lg shadow-orange-100">
          <CalendarHeart className="mb-4 h-7 w-7 text-orange-500" />
          <p className="text-3xl font-black text-stone-950">4</p>
          <p className="text-sm font-bold text-stone-500">weeks captured</p>
        </div>
        <div className="rounded-[1.75rem] bg-white/75 p-4 shadow-lg shadow-violet-100">
          <Sparkles className="mb-4 h-7 w-7 text-violet-500" />
          <p className="text-3xl font-black text-stone-950">1</p>
          <p className="text-sm font-bold text-stone-500">monthly insight</p>
        </div>
      </section>

      <section className="space-y-3">
        {focusCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.href}
              href={card.href}
              className="soft-card flex items-center gap-4 rounded-[1.75rem] p-4 transition active:scale-[0.98]"
            >
              <div className={`grid h-14 w-14 place-items-center rounded-3xl ${card.color}`}>
                <Icon className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-black tracking-[-0.03em] text-stone-950">
                  {card.title}
                </h3>
                <p className="text-sm font-semibold text-stone-500">{card.body}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-stone-400" />
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
