import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { answerSecretary, type ChatTurn } from "@/lib/secretary";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

function readHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-12)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const role = (item as { role?: unknown }).role;
      const text = cleanMultiline((item as { text?: unknown }).text, 2000);
      if ((role !== "user" && role !== "assistant") || text.length < 1) return null;
      return { role, text };
    })
    .filter((item): item is ChatTurn => Boolean(item));
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`secretary:${ip}`, 30))) {
      return jsonError("Too many questions. Try again later.", 429);
    }
    const body = await readJson(request);
    const question = cleanMultiline(body?.question, 2000);
    if (question.length < 3) return jsonError("Ask a question of at least 3 characters.");
    return jsonOk(answerSecretary(question, readHistory(body?.history)));
  } catch (error) {
    return handleApiError(error);
  }
}
