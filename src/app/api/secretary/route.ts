import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { answerSecretary } from "@/lib/secretary";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`secretary:${ip}`, 30))) {
      return jsonError("Too many questions. Try again later.", 429);
    }
    const body = await readJson(request);
    const question = cleanMultiline(body?.question, 500);
    if (question.length < 3) return jsonError("Ask a question of at least 3 characters.");
    return jsonOk(answerSecretary(question));
  } catch (error) {
    return handleApiError(error);
  }
}
