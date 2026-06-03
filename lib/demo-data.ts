import { defaultStudent } from "@/lib/config";

export type TimelineItem = {
  id: string;
  kind: "reflection" | "upload" | "insight" | "achievement";
  title: string;
  body: string;
  date: string;
  accent: string;
};

export const demoTimeline: TimelineItem[] = [
  {
    id: "april-insight",
    kind: "insight",
    title: "April 2026 summary",
    body: "Strong curiosity toward storytelling, growing confidence in group play, and repeated return to drawing activities.",
    date: "2026-04-30",
    accent: "from-orange-200 to-amber-100"
  },
  {
    id: "drawing-upload",
    kind: "upload",
    title: "Uploaded drawing activity",
    body: "A colorful nature drawing with a small story about birds finding their home.",
    date: "2026-04-21",
    accent: "from-emerald-200 to-lime-100"
  },
  {
    id: "weekly-storytelling",
    kind: "reflection",
    title: "Longest focus: storytelling",
    body: "Ishvi voluntarily returned to the same picture book three evenings in a row and narrated her own ending.",
    date: "2026-04-14",
    accent: "from-violet-200 to-fuchsia-100"
  },
  {
    id: "group-play",
    kind: "achievement",
    title: "Increased confidence during group play",
    body: "She joined a new activity faster than usual and asked to explain the rules to a friend.",
    date: "2026-04-07",
    accent: "from-sky-200 to-cyan-100"
  }
];

export const demoInsight = {
  studentName: defaultStudent.name,
  month: "April 2026",
  summary:
    "Ishvi showed a recurring pull toward storytelling, nature themes, and expressive drawing. Her confidence appeared strongest when activities allowed imagination and gentle social participation.",
  strengths: ["Narrative imagination", "Returning to self-chosen activities", "Warm social participation"],
  recurringInterests: ["Stories", "Nature", "Art"],
  exposureSuggestions: [
    "Offer story cards with animal and nature prompts.",
    "Create a weekly drawing-and-tell ritual.",
    "Invite low-pressure group storytelling with one familiar friend."
  ],
  guardrail:
    "These are developmental observations only, not diagnoses, IQ analysis, or career predictions."
};
