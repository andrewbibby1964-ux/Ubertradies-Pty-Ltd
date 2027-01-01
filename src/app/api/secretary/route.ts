import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { answerDennisCue, type ChatTurn } from "@/lib/dennis-cue";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

function parseHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-12)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const role = (item as { role?: unknown }).role;
      const content = cleanMultiline((item as { content?: unknown }).content, 2000);
      if ((role !== "user" && role !== "assistant") || content.length < 1) return null;
      return { role, content };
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
    return jsonOk(answerDennisCue({ question, history: parseHistory(body?.history) }));
  } catch (error) {
    return handleApiError(error);
  }
}
