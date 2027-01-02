import { clientIp, handleApiError, optionalUser, rateLimit, readJson, TOO_MANY_REQUESTS } from "@/lib/api";
import { answerSecretary, type ChatTurn } from "@/lib/secretary";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

const MAX_HISTORY = 12;
const MAX_MESSAGE = 2000;
const BLOCKED_CLIENT_FIELDS = ["model", "system", "systemPrompt", "prompt", "max_tokens", "maxTokens", "temperature"];

function readHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-MAX_HISTORY)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const role = (item as { role?: unknown }).role;
      const text = cleanMultiline((item as { text?: unknown }).text, MAX_MESSAGE);
      if ((role !== "user" && role !== "assistant") || text.length < 1) return null;
      return { role, text };
    })
    .filter((item): item is ChatTurn => Boolean(item));
}

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (!(await rateLimit(`secretary:${ip}`, 20))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const user = await optionalUser();
    if (user && !(await rateLimit(`secretary-user:${user.id}`, 30))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    if (BLOCKED_CLIENT_FIELDS.some((field) => field in body)) {
      return jsonError("Dennis Cue uses the site assistant settings. Send a question only.");
    }
    if (Array.isArray(body.history) && body.history.length > 40) {
      return jsonError("That conversation is too long. Start a new question.");
    }
    const question = cleanMultiline(body.question, MAX_MESSAGE);
    if (question.length < 3) return jsonError("Ask a question of at least 3 characters.");
    const reply = answerSecretary(question, readHistory(body.history));
    const answer = reply.answer.slice(0, 4000);
    return jsonOk({ ...reply, answer });
  } catch (error) {
    return handleApiError(error);
  }
}
