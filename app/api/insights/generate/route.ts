import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { defaultStudent } from "@/lib/config";
import { demoInsight } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const requestSchema = z.object({
  studentId: z.string().uuid().optional(),
  month: z.string().optional()
});

const responseSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()),
  recurringInterests: z.array(z.string()),
  emotionalPatterns: z.array(z.string()).default([]),
  attentionTrends: z.array(z.string()).default([]),
  confidenceSignals: z.array(z.string()).default([]),
  exposureSuggestions: z.array(z.string()),
  guardrail: z.string()
});

type ParentResponse = {
  response: string;
  created_at: string;
  pla_questions?:
    | {
        category: string;
        question: string;
      }
    | Array<{
        category: string;
        question: string;
      }>
    | null;
};

type Evidence = {
  type: string;
  notes: string | null;
  uploaded_at: string;
};

function monthLabel(date = new Date()) {
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(date);
}

function fallbackPayload(month: string) {
  return {
    ...demoInsight,
    month,
    studentName: defaultStudent.name
  };
}

function parseModelOutput(output: string) {
  try {
    return JSON.parse(output);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => ({})));
  const month = body.success && body.data.month ? body.data.month : monthLabel();
  const studentId = body.success && body.data.studentId ? body.data.studentId : defaultStudent.id;

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(fallbackPayload(month));
  }

  const supabase = createClient();
  let responses: ParentResponse[] = [];
  let evidence: Evidence[] = [];

  if (supabase) {
    const responsesResult = await supabase
      .from("parent_responses")
      .select("response, created_at, pla_questions(category, question)")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(80);

    const evidenceResult = await supabase
      .from("uploaded_evidence")
      .select("type, notes, uploaded_at")
      .eq("student_id", studentId)
      .order("uploaded_at", { ascending: false })
      .limit(40);

    responses = (responsesResult.data || []) as unknown as ParentResponse[];
    evidence = (evidenceResult.data || []) as unknown as Evidence[];
  }

  const prompt = `Analyze these developmental observations for ${defaultStudent.name}.

Month: ${month}

Parent reflections:
${JSON.stringify(responses, null, 2)}

Uploaded evidence and academic artifacts:
${JSON.stringify(evidence, null, 2)}

Identify:
- recurring interests
- emotional patterns
- attention trends
- confidence signals
- suggested exposure areas

Rules:
- Do not generate psychological diagnoses.
- Do not predict careers.
- Do not claim IQ analysis.
- Use gentle, parent-friendly language.
- Keep it concise and practical.
- Return only valid JSON with keys: summary, strengths, recurringInterests, emotionalPatterns, attentionTrends, confidenceSignals, exposureSuggestions, guardrail.`;

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    input: prompt,
    text: {
      format: {
        type: "json_object"
      }
    }
  });

  const parsed = responseSchema.safeParse(parseModelOutput(completion.output_text));
  const insight = parsed.success
    ? parsed.data
    : {
        summary: completion.output_text.slice(0, 1200),
        strengths: [],
        recurringInterests: [],
        emotionalPatterns: [],
        attentionTrends: [],
        confidenceSignals: [],
        exposureSuggestions: [],
        guardrail:
          "These are developmental observations only, not diagnoses, IQ analysis, or career predictions."
      };

  if (supabase) {
    await supabase.from("ai_insights").insert({
      student_id: studentId,
      summary: JSON.stringify(insight),
      month
    });
  }

  return NextResponse.json({
    studentName: defaultStudent.name,
    month,
    ...insight
  });
}
