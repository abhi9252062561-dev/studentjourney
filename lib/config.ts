export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const defaultStudent = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Ishvi",
  dob: "2019-04-18",
  parent_name: "Ishvi's parents"
};

export const evidenceBucket = "evidence";
