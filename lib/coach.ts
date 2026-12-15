export type Level = "beginner" | "intermediate" | "advanced";

export type CoachRequest = {
  topic: string;
  minutes: number;
  level: Level;
  feedback?: string;
  previousPlan?: CoachPlan;
};

export type CoachPlan = {
  headline: string;
  summary: string;
  steps: { title: string; minutes: number; action: string }[];
  exercise: string;
  checkQuestion: string;
  nextMove: string;
};

export function parseCoachRequest(value: unknown): CoachRequest | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const topic = typeof data.topic === "string" ? data.topic.trim() : "";
  const feedback = typeof data.feedback === "string" ? data.feedback.trim() : undefined;
  const minutes = Number(data.minutes);
  const level = data.level;
  if (!topic || topic.length > 120 || !Number.isInteger(minutes) || minutes < 15 || minutes > 180) return null;
  if (level !== "beginner" && level !== "intermediate" && level !== "advanced") return null;
  if (feedback && feedback.length > 240) return null;
  return { topic, minutes, level, feedback, previousPlan: isCoachPlan(data.previousPlan) ? data.previousPlan : undefined };
}

export function isCoachPlan(value: unknown): value is CoachPlan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Record<string, unknown>;
  const textFields = ["headline", "summary", "exercise", "checkQuestion", "nextMove"];
  if (!textFields.every((key) => typeof plan[key] === "string" && (plan[key] as string).length <= 1000)) return false;
  return Array.isArray(plan.steps) && plan.steps.length === 3 && plan.steps.every((step: unknown) => {
    if (!step || typeof step !== "object") return false;
    const item = step as Record<string, unknown>;
    return typeof item.title === "string" && item.title.length <= 120 && typeof item.action === "string" && item.action.length <= 1000 && typeof item.minutes === "number" && Number.isFinite(item.minutes);
  });
}

export function demoPlan({ topic, minutes, level, feedback }: CoachRequest): CoachPlan {
  const first = Math.max(5, Math.round(minutes * 0.25));
  const second = Math.max(5, Math.round(minutes * 0.5));
  const third = minutes - first - second;
  const adjustment = feedback ? ` You asked: “${feedback}”. Use that as a constraint while you work through the steps.` : "";
  return {
    headline: `Your ${minutes}-minute ${topic} sprint`,
    summary: `A ${level} practice session with a clear finish line.${adjustment}`,
    steps: [
      { title: "Get oriented", minutes: first, action: `Write down what you already know about ${topic}, then identify one idea you need to learn.` },
      { title: "Build something small", minutes: second, action: `Try one hands-on example of ${topic}. Explain each decision in your own words as you go.` },
      { title: "Check and improve", minutes: third, action: `Review your example, fix one mistake, and record the key lesson for next time.` },
    ],
    exercise: `Create a tiny example that demonstrates ${topic}, then change one input and predict what happens before running it.`,
    checkQuestion: `What is one mistake a beginner might make with ${topic}, and how would you catch it?`,
    nextMove: `Start a ${first}-minute timer and write your first question about ${topic}.`,
  };
}
