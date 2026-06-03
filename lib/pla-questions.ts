export type PlaQuestionType =
  | "multiple_choice"
  | "swipe"
  | "emoji_scale"
  | "optional_text"
  | "voice_note";

export type PlaQuestion = {
  id: string;
  category: "curiosity" | "focus" | "confidence" | "emotion" | "initiative" | "surprise";
  question: string;
  question_type: PlaQuestionType;
  options: string[];
  helper: string;
};

export const plaQuestions: PlaQuestion[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    category: "curiosity",
    question: "What fascinated Ishvi the most this week?",
    question_type: "multiple_choice",
    options: ["Animals", "Stories", "Nature", "Space", "Music", "Art"],
    helper: "Tap the spark that stayed with her."
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    category: "focus",
    question: "Where did Ishvi show longest focus?",
    question_type: "multiple_choice",
    options: ["Reading", "Building", "Drawing", "Outdoor play", "Pretend play", "Numbers"],
    helper: "Notice the activity that held her attention naturally."
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    category: "confidence",
    question: "How confident did Ishvi seem during new activities this week?",
    question_type: "emoji_scale",
    options: ["😟", "🙂", "😊", "🤩"],
    helper: "Slide toward the face that felt most true."
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    category: "initiative",
    question: "What activity did she voluntarily return to repeatedly?",
    question_type: "optional_text",
    options: [],
    helper: "A short phrase is enough."
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    category: "emotion",
    question: "Did this week feel more calm or more stretched?",
    question_type: "swipe",
    options: ["Calm and settled", "Stretched but growing"],
    helper: "Swipe or tap the side that fits."
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    category: "surprise",
    question: "Anything surprising this week?",
    question_type: "voice_note",
    options: [],
    helper: "Record a tiny memory or type one line."
  }
];
