"use client";

import { useState } from "react";
import { FileUp, ImagePlus, Sparkles, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { defaultStudent, evidenceBucket, isSupabaseConfigured } from "@/lib/config";
import { saveLocalUpload } from "@/lib/storage";
import { ishviStudentInsert } from "@/lib/student";
import { createClient } from "@/lib/supabase/client";

const evidenceTypes = ["marksheet", "certificate", "activity report", "drawing", "photo", "video"];

export default function UploadPage() {
  const [type, setType] = useState(evidenceTypes[0]);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    if (!file) {
      setMessage("Choose a file first.");
      return;
    }

    setSaving(true);
    setMessage("");

    const supabase = createClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "-");
    const path = `${defaultStudent.id}/${Date.now()}-${safeName}`;

    if (supabase) {
      await supabase.from("students").upsert(ishviStudentInsert(), { onConflict: "id" });

      const { error } = await supabase.storage.from(evidenceBucket).upload(path, file, {
        contentType: file.type,
        upsert: false
      });

      if (!error) {
        const { data } = supabase.storage.from(evidenceBucket).getPublicUrl(path);
        const insert = await supabase.from("uploaded_evidence").insert({
          student_id: defaultStudent.id,
          type,
          file_url: data.publicUrl,
          notes
        });

        if (!insert.error) {
          setMessage("Evidence saved to Ishvi's timeline.");
          setFile(null);
          setNotes("");
          setSaving(false);
          return;
        }
      }
    }

    saveLocalUpload({
      type,
      file_url: URL.createObjectURL(file),
      notes
    });
    setMessage("Evidence saved locally for demo mode.");
    setFile(null);
    setNotes("");
    setSaving(false);
  }

  return (
    <AppShell title="Add evidence" eyebrow="Memories + academics">
      <section className="soft-card mb-5 rounded-[2.25rem] p-5">
        <div className="mb-5 grid h-16 w-16 place-items-center rounded-[1.75rem] bg-emerald-100 text-emerald-700">
          <ImagePlus className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-black leading-tight tracking-[-0.05em] text-stone-950">
          Save a small proof of growth.
        </h2>
        <p className="mt-3 text-base font-semibold leading-7 text-stone-500">
          Marksheets, certificates, activity reports, drawings, photos, and videos all become part
          of the longitudinal memory.
        </p>
      </section>

      <section className="space-y-4">
        <div className="soft-card rounded-[1.75rem] p-4">
          <p className="mb-3 text-sm font-black text-stone-700">What are you uploading?</p>
          <div className="flex snap-x gap-2 overflow-x-auto pb-1">
            {evidenceTypes.map((item) => (
              <button
                key={item}
                onClick={() => setType(item)}
                className={`snap-start rounded-full px-4 py-3 text-sm font-black capitalize transition ${
                  type === item ? "bg-stone-950 text-white" : "bg-white/80 text-stone-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <label className="soft-card flex cursor-pointer flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-orange-200 p-8 text-center">
          <UploadCloud className="mb-3 h-10 w-10 text-orange-500" />
          <span className="text-lg font-black text-stone-900">
            {file ? file.name : "Tap to choose file"}
          </span>
          <span className="mt-2 text-sm font-semibold text-stone-500">
            Images, PDFs, audio, and video are supported by Supabase Storage.
          </span>
          <input
            type="file"
            className="hidden"
            accept="image/*,video/*,audio/*,.pdf"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
        </label>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Optional note: what should future-you remember?"
          rows={5}
          className="w-full rounded-[1.75rem] border border-orange-100 bg-white/80 p-4 text-base font-semibold leading-7 outline-none ring-orange-300 transition placeholder:text-stone-300 focus:ring-4"
        />

        <button
          onClick={submit}
          disabled={saving || !file}
          className="tap-target flex w-full items-center justify-center gap-3 rounded-full bg-emerald-500 px-5 py-4 text-base font-black text-white shadow-xl shadow-emerald-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Add to timeline"}
          <FileUp className="h-5 w-5" />
        </button>

        {!isSupabaseConfigured ? (
          <p className="rounded-3xl bg-white/70 p-3 text-center text-xs font-bold text-stone-500">
            Demo mode: configure Supabase to persist uploads beyond this browser.
          </p>
        ) : null}

        {message ? (
          <p className="flex items-center justify-center gap-2 rounded-3xl bg-white/80 p-3 text-center text-sm font-black text-stone-700">
            <Sparkles className="h-4 w-4 text-orange-500" />
            {message}
          </p>
        ) : null}
      </section>
    </AppShell>
  );
}
