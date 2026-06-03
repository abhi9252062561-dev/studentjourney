import Link from "next/link";
import { ArrowRight, Heart, Mic, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mobile-shell flex flex-col justify-between px-5 py-6">
      <section className="pt-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-orange-600 shadow-lg shadow-orange-100">
          <Sparkles className="h-4 w-4" />
          AI-powered developmental intelligence
        </div>

        <div className="soft-card rounded-[2.25rem] p-6">
          <div className="mb-8 grid h-20 w-20 place-items-center rounded-[2rem] bg-gradient-to-br from-orange-200 to-violet-200 text-4xl">
            🌼
          </div>
          <h1 className="text-5xl font-black leading-[0.92] tracking-[-0.07em] text-stone-950">
            Ishvi Growth Journey
          </h1>
          <p className="mt-5 text-lg leading-7 text-stone-600">
            A warm, mobile-first memory system for weekly reflections, evidence, and gentle AI
            summaries across childhood.
          </p>
        </div>
      </section>

      <section className="space-y-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[1.75rem] bg-white/75 p-4 shadow-lg shadow-orange-100">
            <Heart className="mb-3 h-6 w-6 text-rose-500" />
            <p className="text-sm font-bold text-stone-800">Reflect in under 3 minutes</p>
          </div>
          <div className="rounded-[1.75rem] bg-white/75 p-4 shadow-lg shadow-emerald-100">
            <Mic className="mb-3 h-6 w-6 text-emerald-600" />
            <p className="text-sm font-bold text-stone-800">Voice notes and photos welcome</p>
          </div>
        </div>

        <Link
          href="/login"
          className="tap-target flex items-center justify-center gap-3 rounded-full bg-stone-950 px-5 py-4 text-base font-black text-white shadow-xl shadow-stone-300"
        >
          Begin Ishvi&apos;s journey
          <ArrowRight className="h-5 w-5" />
        </Link>
      </section>
    </main>
  );
}
