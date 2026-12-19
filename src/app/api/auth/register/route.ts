import { createSession, findUserByEmail, hashPassword, publicUser, resolveSessionViewer } from "@/lib/auth";
import { sqlOne } from "@/lib/db";
import { isActiveRegion } from "@/lib/constants";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { cleanEmail, cleanText, jsonError, jsonOk } from "@/lib/validate";
import type { User } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`register:${ip}`, 12))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");

    const name = cleanText(body.name, 80);
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role === "tradie" ? "tradie" : body.role === "customer" ? "customer" : "";
    const phone = cleanText(body.phone, 30) || null;
    const suburb = cleanText(body.suburb, 80) || null;
    const region = typeof body.region === "string" && isActiveRegion(body.region) ? body.region : null;

    if (!name || !email || password.length < 8 || !role) {
      return jsonError("Name, email, a password of at least 8 characters, and a role are required.");
    }
    if (email.endsWith("@ubertradies.example")) {
      return jsonError("That email domain is reserved for sample accounts.");
    }
    if (await findUserByEmail(email)) return jsonError("An account with that email already exists.", 409);

    const viewer = await resolveSessionViewer(request);
    const passwordHash = await hashPassword(password);
    const user = await sqlOne<User>(
      `insert into users (email, password_hash, name, role, phone, suburb, region, identity_sub)
       values ($1, $2, $3, $4, $5, $6, $7, $8)
       returning id, email, name, role, phone, suburb, region, is_demo`,
      [email, passwordHash, name, role, phone, suburb, region, viewer?.sub ?? null],
    );
    if (!user) return jsonError("Could not create account", 500);
    await createSession(user.id, request);
    return jsonOk({ user: publicUser(user) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
