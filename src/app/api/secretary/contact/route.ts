import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { sql } from "@/lib/db";
import { cleanEmail, cleanMultiline, cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`secretary-contact:${ip}`, 8))) {
      return jsonError("Too many secretary messages. Try again later.", 429);
    }
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const channel = body.channel === "callback" ? "callback" : "email";
    const name = cleanText(body.name, 120);
    const email = cleanEmail(body.email);
    const phone = cleanText(body.phone, 40);
    const message = cleanMultiline(body.message, 2000);
    if (name.length < 2) return jsonError("Enter your name.");
    if (message.length < 3) return jsonError("Enter a message of at least 3 characters.");
    if (channel === "email" && !email) return jsonError("Enter a valid email address.");
    if (channel === "callback" && phone.length < 6) return jsonError("Enter a phone number for the callback request.");
    await sql(
      `insert into secretary_messages (channel, name, email, phone, message)
       values ($1, $2, $3, $4, $5)`,
      [channel, name, email || null, phone || null, message],
    );
    return jsonOk({
      ok: true,
      notice:
        channel === "callback"
          ? "Dennis Cue recorded your callback request. You can also call Administration on +61 420 112 731."
          : "Dennis Cue recorded your message. Official operator emails are listed on the Contact page.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
