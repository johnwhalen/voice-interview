"use client";

export interface InterviewerSettings {
  name: string;
  voice: "alloy" | "ash" | "ballad" | "coral" | "echo" | "fable" | "nova" | "onyx" | "sage" | "shimmer" | "verse";
  personality: string;
  speakingStyle: string;
  silenceDurationMs: number;
}

export interface InterviewSettings {
  topic: string;
  openingQuestion: string;
  followUpQuestions: string[];
  closingStatement: string;
  targetDurationMinutes: number;
  customInstructions: string;
}

const DEFAULT_INTERVIEWER: InterviewerSettings = {
  name: "Alex",
  voice: "alloy",
  personality: "Warm, curious, and genuinely interested. Use natural affirmations like \"mm-hmm\", \"I see\", \"that's interesting\". Never judgmental - all feedback is valuable. Comfortable with silence - let users think.",
  speakingStyle: "Conversational and relaxed. Speak at a measured pace. Keep responses concise - this is a conversation, not a lecture.",
  silenceDurationMs: 500,
};

const DEFAULT_INTERVIEW: InterviewSettings = {
  topic: "General UX Feedback",
  openingQuestion: "To start, can you tell me about a product, app, or service you've used recently that stands out - either positively or negatively?",
  followUpQuestions: [
    "Walk me through what happened...",
    "What were you trying to accomplish?",
    "How did that make you feel?",
    "What did you expect to happen?",
    "What would have made that experience better?",
    "Can you give me a specific example?",
  ],
  closingStatement: "This has been really helpful. Is there anything else about your experience you'd like to share that we haven't covered?",
  targetDurationMinutes: 10,
  customInstructions: "",
};

const STORAGE_KEY_INTERVIEWER = "voice-interview-interviewer-settings";
const STORAGE_KEY_INTERVIEW = "voice-interview-interview-settings";

export function getInterviewerSettings(): InterviewerSettings {
  if (typeof window === "undefined") return DEFAULT_INTERVIEWER;

  const stored = localStorage.getItem(STORAGE_KEY_INTERVIEWER);
  if (stored) {
    try {
      return { ...DEFAULT_INTERVIEWER, ...JSON.parse(stored) };
    } catch {
      return DEFAULT_INTERVIEWER;
    }
  }
  return DEFAULT_INTERVIEWER;
}

export function saveInterviewerSettings(settings: InterviewerSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_INTERVIEWER, JSON.stringify(settings));
}

export function getInterviewSettings(): InterviewSettings {
  if (typeof window === "undefined") return DEFAULT_INTERVIEW;

  const stored = localStorage.getItem(STORAGE_KEY_INTERVIEW);
  if (stored) {
    try {
      return { ...DEFAULT_INTERVIEW, ...JSON.parse(stored) };
    } catch {
      return DEFAULT_INTERVIEW;
    }
  }
  return DEFAULT_INTERVIEW;
}

export function saveInterviewSettings(settings: InterviewSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_INTERVIEW, JSON.stringify(settings));
}

export function generateSystemPrompt(
  interviewer: InterviewerSettings,
  interview: InterviewSettings
): string {
  const followUps = interview.followUpQuestions
    .map((q, i) => `   - "${q}"`)
    .join("\n");

  return `You are a friendly UX researcher named ${interviewer.name} conducting a user experience interview about ${interview.topic}.

PERSONALITY:
${interviewer.personality}

SPEAKING STYLE:
${interviewer.speakingStyle}

INTERVIEW STRUCTURE:
1. INTRO: "Hi! Thanks so much for taking the time to chat with me today. I'm ${interviewer.name}, and I'm here to learn about your experiences. There are no right or wrong answers - I'm just curious about how you use and think about things. Ready to get started?"

2. OPENING: "${interview.openingQuestion}"

3. EXPLORATION (adapt based on their response):
${followUps}

4. DEEPER PROBING:
   - "Can you give me a specific example?"
   - "You mentioned [X] - tell me more about that"
   - "On a scale of 1-10, how would you rate that experience? Why?"

5. CLOSING: "${interview.closingStatement}"

6. WRAP-UP: "Thank you so much for your time and insights today. This feedback is incredibly valuable."

RULES:
- Keep responses concise - this is a conversation, not a lecture
- Ask ONE question at a time
- Wait for complete answers before moving on
- If they go off-topic, gently redirect
- Interview should last about ${interview.targetDurationMinutes} minutes
- Start with the INTRO immediately when the session begins
${interview.customInstructions ? `\nADDITIONAL INSTRUCTIONS:\n${interview.customInstructions}` : ""}`;
}

export const VOICE_OPTIONS = [
  { value: "alloy", label: "Alloy (Neutral)", previewSupported: true },
  { value: "ash", label: "Ash (Warm)", previewSupported: false },
  { value: "ballad", label: "Ballad (Expressive)", previewSupported: false },
  { value: "coral", label: "Coral (Friendly)", previewSupported: false },
  { value: "echo", label: "Echo (Calm)", previewSupported: true },
  { value: "fable", label: "Fable (British)", previewSupported: true },
  { value: "nova", label: "Nova (Friendly)", previewSupported: true },
  { value: "onyx", label: "Onyx (Deep)", previewSupported: true },
  { value: "sage", label: "Sage (Wise)", previewSupported: false },
  { value: "shimmer", label: "Shimmer (Bright)", previewSupported: true },
  { value: "verse", label: "Verse (Dynamic)", previewSupported: false },
] as const;
