import { defaultStudent } from "@/lib/config";
import type { TimelineItem } from "@/lib/demo-data";

export type StoredResponse = {
  id: string;
  student_id: string;
  question_id: string;
  response: string;
  created_at: string;
};

export type StoredUpload = {
  id: string;
  student_id: string;
  type: string;
  file_url: string;
  notes: string;
  uploaded_at: string;
};

const responsesKey = "ishvi-parent-responses";
const uploadsKey = "ishvi-evidence-uploads";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function saveLocalResponses(responses: Array<{ question_id: string; response: string }>) {
  const existing = readJson<StoredResponse[]>(responsesKey, []);
  const created = responses
    .filter((item) => item.response.trim().length > 0)
    .map((item) => ({
      id: crypto.randomUUID(),
      student_id: defaultStudent.id,
      question_id: item.question_id,
      response: item.response,
      created_at: new Date().toISOString()
    }));

  writeJson(responsesKey, [...created, ...existing]);
  return created;
}

export function saveLocalUpload(upload: Omit<StoredUpload, "id" | "student_id" | "uploaded_at">) {
  const existing = readJson<StoredUpload[]>(uploadsKey, []);
  const created = {
    ...upload,
    id: crypto.randomUUID(),
    student_id: defaultStudent.id,
    uploaded_at: new Date().toISOString()
  };

  writeJson(uploadsKey, [created, ...existing]);
  return created;
}

export function getLocalTimelineItems(): TimelineItem[] {
  const responses = readJson<StoredResponse[]>(responsesKey, []);
  const uploads = readJson<StoredUpload[]>(uploadsKey, []);

  return [
    ...responses.map((item) => ({
      id: item.id,
      kind: "reflection" as const,
      title: "Weekly reflection added",
      body: item.response,
      date: item.created_at,
      accent: "from-orange-200 to-amber-100"
    })),
    ...uploads.map((item) => ({
      id: item.id,
      kind: "upload" as const,
      title: `${item.type} uploaded`,
      body: item.notes || "A new piece of growth evidence was saved.",
      date: item.uploaded_at,
      accent: "from-emerald-200 to-lime-100"
    }))
  ];
}
