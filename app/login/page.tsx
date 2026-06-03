"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function signInWithGoogle() {
    const supabase = createClient();
    if (!supabase) {
      setMessage("Supabase is not configured yet. Use demo mode to explore the MVP.");
      return;
    }

    setLoading(true);
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`
      }
    });
    setLoading(false);

    if (error) {
      setMessage(error.message);
    }
  }

  async function sendOtp() {
    const supabase = createClient();
    if (!supabase) {
      setMessage("Supabase is not configured yet. Use demo mode to explore the MVP.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });
    setLoading(false);
    setMessage(error ? error.message : "Check your email for a magic login link.");
  }

  return (
    <main className="mobile-shell flex flex-col justify-between px-5 py-6">
      <section>
        <Link href="/" className="text-sm font-bold text-stone-500">
          ← Back
        </Link>

        <div className="mt-8">
          <p className="mb-2 text-xs font-black uppercase tracking-[0.24em] text-orange-500">
            Parent login
          </p>
          <h1 className="text-4xl font-black leading-none tracking-[-0.06em] text-stone-950">
            Continue gently, without friction.
          </h1>
          <p className="mt-4 text-base leading-7 text-stone-600">
            Save Ishvi&apos;s reflections privately with Supabase Auth. The MVP also includes a local
            demo mode for quick review.
          </p>
        </div>
      </section>

      <section className="soft-card space-y-4 rounded-[2.25rem] p-5">
        <button
          onClick={signInWithGoogle}
          disabled={loading}
          className="tap-target flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-4 text-base font-black text-stone-900 shadow-lg shadow-orange-100 disabled:opacity-60"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-stone-950 text-sm text-white">
            G
          </span>
          Continue with Google
        </button>

        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-stone-400">
          <span className="h-px flex-1 bg-stone-200" />
          or OTP
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-stone-700">
            <Mail className="h-4 w-4" />
            Email
          </span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="parent@example.com"
            type="email"
            className="tap-target w-full rounded-3xl border border-orange-100 bg-white/80 px-4 text-base font-semibold outline-none ring-orange-300 transition focus:ring-4"
          />
        </label>

        <button
          onClick={sendOtp}
          disabled={!email || loading}
          className="tap-target flex w-full items-center justify-center gap-3 rounded-full bg-orange-500 px-5 py-4 text-base font-black text-white shadow-xl shadow-orange-200 disabled:opacity-50"
        >
          Send magic link
          <ArrowRight className="h-5 w-5" />
        </button>

        {!isSupabaseConfigured ? (
          <Link
            href="/dashboard"
            className="tap-target flex w-full items-center justify-center gap-3 rounded-full bg-stone-950 px-5 py-4 text-base font-black text-white"
          >
            Explore demo journey
            <ShieldCheck className="h-5 w-5" />
          </Link>
        ) : null}

        {message ? (
          <p className="rounded-3xl bg-white/80 p-3 text-center text-sm font-semibold text-stone-600">
            {message}
          </p>
        ) : null}
      </section>
    </main>
  );
}
