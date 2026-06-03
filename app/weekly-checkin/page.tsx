"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Check, Mic, Pause, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { defaultStudent, evidenceBucket, isSupabaseConfigured } from "@/lib/config";
import { plaQuestions } from "@/lib/pla-questions";
import { saveLocalResponses, saveLocalUpload } from "@/lib/storage";
import { ishviStudentInsert } from "@/lib/student";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/ui";

export default function WeeklyCheckinPage() {
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [recording, setRecording] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);

  const question = plaQuestions[active];
  const progress = Math.round(((active + 1) / plaQuestions.length) * 100);
  const currentAnswer = answers[question.id] || "";
  const canGoNext = currentAnswer.trim().length > 0 || question.question_type === "voice_note";

  const selectedCount = useMemo(
    () => Object.values(answers).filter((answer) => answer.trim().length > 0).length,
    [answers]
  );

  function setAnswer(value: string) {
    setAnswers((current) => ({ ...current, [question.id]: value }));
  }

  function next() {
    if (active < plaQuestions.length - 1) {
      setActive((value) => value + 1);
    }
  }

  function previous() {
    if (active > 0) {
      setActive((value) => value - 1);
    }
  }

  async function toggleRecording() {
    if (recording) {
      recorder.current?.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("Voice recording is not available in this browser.");
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    mediaRecorder.ondataavailable = (event) => chunks.push(event.data);
    mediaRecorder.onstop = () => {
      setVoiceBlob(new Blob(chunks, { type: "audio/webm" }));
      stream.getTracks().forEach((track) => track.stop());
      setAnswer(currentAnswer || "Voice note recorded");
    };
    recorder.current = mediaRecorder;
    mediaRecorder.start();
    setRecording(true);
  }

  async function uploadEvidence(file: File | Blob, type: string, notes: string) {
    const supabase = createClient();
    const extension = type === "voice note" ? "webm" : file instanceof File ? file.name.split(".").pop() : "bin";
    const path = `${defaultStudent.id}/${Date.now()}-${type.replace(/\s+/g, "-")}.${extension}`;

    if (supabase) {
      await supabase.from("students").upsert(ishviStudentInsert(), { onConflict: "id" });

      const { error } = await supabase.storage.from(evidenceBucket).upload(path, file, {
        upsert: false,
        contentType: file.type
      });

      if (!error) {
        const { data } = supabase.storage.from(evidenceBucket).getPublicUrl(path);
        await supabase.from("uploaded_evidence").insert({
          student_id: defaultStudent.id,
          type,
          file_url: data.publicUrl,
          notes
        });
        return;
      }
    }

    saveLocalUpload({
      type,
      file_url: typeof URL !== "undefined" ? URL.createObjectURL(file) : "",
      notes
    });
  }

  async function submit() {
    setSaving(true);
    setMessage("");

    const responseRows = Object.entries(answers).map(([questionId, response]) => ({
      student_id: defaultStudent.id,
      question_id: questionId,
      response
    }));

    const supabase = createClient();
    if (supabase) {
      await supabase.from("students").upsert(ishviStudentInsert(), { onConflict: "id" });
    }

    const { error } =
      supabase && responseRows.length > 0
        ? await supabase.from("parent_responses").insert(responseRows)
        : { error: null };

    if (!supabase || error) {
      saveLocalResponses(
        responseRows.map((row) => ({ question_id: row.question_id, response: row.response }))
      );
    }

    if (photo) {
      await uploadEvidence(photo, "weekly photo", "Optional photo attached to weekly reflection");
    }

    if (voiceBlob) {
      await uploadEvidence(voiceBlob, "voice note", currentAnswer || "Voice note reflection");
    }

    setSaving(false);
    setDone(true);
  }

  return (
    <AppShell title="Weekly check-in" eyebrow="Under 3 minutes">
      {done ? (
        <section className="soft-card rounded-[2.5rem] p-6 text-center">
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-[2rem] bg-emerald-100 text-4xl">
            🌟
          </div>
          <h2 className="text-3xl font-black tracking-[-0.05em] text-stone-950">
            Reflection saved
          </h2>
          <p className="mt-3 text-base leading-7 text-stone-600">
            You captured {selectedCount} signals from Ishvi&apos;s week. Small memories like these become
            powerful over time.
          </p>
        </section>
      ) : (
        <>
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between text-sm font-black text-stone-500">
              <span>
                {active + 1} of {plaQuestions.length}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 to-violet-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              key={question.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 90) {
                  if (question.question_type === "swipe") {
                    setAnswer(info.offset.x > 0 ? question.options[0] : question.options[1]);
                  }
                  next();
                }
              }}
              initial={{ opacity: 0, x: 80, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -80, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="soft-card min-h-[520px] rounded-[2.5rem] p-5"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-orange-600">
                  {question.category}
                </span>
                <Sparkles className="h-5 w-5 text-violet-400" />
              </div>

              <h2 className="text-3xl font-black leading-tight tracking-[-0.05em] text-stone-950">
                {question.question}
              </h2>
              <p className="mt-3 text-base font-semibold leading-7 text-stone-500">
                {question.helper}
              </p>

              <div className="mt-8">{renderAnswerControl()}</div>

              <div className="mt-8 rounded-[1.75rem] bg-white/70 p-4">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-black text-stone-700">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100 text-orange-600">
                    <Camera className="h-5 w-5" />
                  </span>
                  Optional photo for this week
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => setPhoto(event.target.files?.[0] || null)}
                  />
                </label>
                {photo ? (
                  <p className="mt-3 text-sm font-semibold text-stone-500">{photo.name}</p>
                ) : null}
              </div>
            </motion.section>
          </AnimatePresence>

          {message ? (
            <p className="mt-4 rounded-3xl bg-white/80 p-3 text-center text-sm font-bold text-stone-600">
              {message}
            </p>
          ) : null}

          <div className="mt-5 flex gap-3">
            <button
              onClick={previous}
              disabled={active === 0}
              className="tap-target grid w-16 place-items-center rounded-full bg-white/80 text-stone-700 shadow-lg shadow-orange-100 disabled:opacity-40"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            {active === plaQuestions.length - 1 ? (
              <button
                onClick={submit}
                disabled={saving}
                className="tap-target flex flex-1 items-center justify-center gap-3 rounded-full bg-stone-950 px-5 py-4 text-base font-black text-white shadow-xl shadow-stone-300 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save reflection"}
                <Check className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={next}
                disabled={!canGoNext}
                className="tap-target flex flex-1 items-center justify-center gap-3 rounded-full bg-orange-500 px-5 py-4 text-base font-black text-white shadow-xl shadow-orange-200 disabled:opacity-50"
              >
                Next card
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {!isSupabaseConfigured ? (
            <p className="mt-4 text-center text-xs font-semibold text-stone-500">
              Demo mode: reflections are saved locally until Supabase keys are configured.
            </p>
          ) : null}
        </>
      )}
    </AppShell>
  );

  function renderAnswerControl() {
    if (question.question_type === "emoji_scale") {
      const selectedIndex = Math.max(0, question.options.indexOf(currentAnswer));
      return (
        <div>
          <div className="mb-5 flex justify-between text-4xl">
            {question.options.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setAnswer(emoji)}
                className={cn(
                  "grid h-16 w-16 place-items-center rounded-[1.5rem] transition",
                  currentAnswer === emoji
                    ? "scale-110 bg-white shadow-xl shadow-orange-100"
                    : "bg-white/50"
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={question.options.length - 1}
            value={selectedIndex}
            onChange={(event) => setAnswer(question.options[Number(event.target.value)])}
            className="w-full accent-orange-500"
          />
        </div>
      );
    }

    if (question.question_type === "optional_text") {
      return (
        <textarea
          value={currentAnswer}
          onChange={(event) => setAnswer(event.target.value)}
          placeholder="She kept returning to..."
          rows={6}
          className="w-full rounded-[1.75rem] border border-orange-100 bg-white/80 p-4 text-lg font-semibold leading-7 outline-none ring-orange-300 transition placeholder:text-stone-300 focus:ring-4"
        />
      );
    }

    if (question.question_type === "voice_note") {
      return (
        <div className="space-y-4">
          <button
            onClick={toggleRecording}
            className={cn(
              "tap-target flex w-full items-center justify-center gap-3 rounded-full px-5 py-4 text-base font-black shadow-xl",
              recording
                ? "bg-rose-500 text-white shadow-rose-200"
                : "bg-orange-500 text-white shadow-orange-200"
            )}
          >
            {recording ? <Pause className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            {recording ? "Stop recording" : voiceBlob ? "Record again" : "Record voice note"}
          </button>
          {voiceBlob ? (
            <p className="rounded-3xl bg-emerald-50 p-3 text-center text-sm font-black text-emerald-700">
              Voice note ready
            </p>
          ) : null}
          <textarea
            value={currentAnswer === "Voice note recorded" ? "" : currentAnswer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Or type one surprising moment..."
            rows={4}
            className="w-full rounded-[1.75rem] border border-orange-100 bg-white/80 p-4 text-base font-semibold leading-7 outline-none ring-orange-300 transition placeholder:text-stone-300 focus:ring-4"
          />
        </div>
      );
    }

    return (
      <div className="grid gap-3">
        {question.options.map((option) => (
          <button
            key={option}
            onClick={() => setAnswer(option)}
            className={cn(
              "tap-target rounded-[1.5rem] px-4 py-4 text-left text-base font-black transition",
              currentAnswer === option
                ? "bg-stone-950 text-white shadow-xl shadow-stone-200"
                : "bg-white/75 text-stone-700 shadow-lg shadow-orange-100"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    );
  }
}
