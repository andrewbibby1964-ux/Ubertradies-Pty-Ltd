import { createSession, findUserByEmail, publicUser, verifyPassword } from "@/lib/auth";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { cleanEmail, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`login:${ip}`, 20))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) return jsonError("Email and password are required.");

    const user = await findUserByEmail(email);
    if (
      !user ||
      user.role === "admin" ||
      user.email.endsWith("@ubertradies.example") ||
      !(await verifyPassword(password, user.password_hash))
    ) {
      return jsonError("Email or password is incorrect.", 401);
    }
    await createSession(user.id);
    return jsonOk({ user: publicUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}
