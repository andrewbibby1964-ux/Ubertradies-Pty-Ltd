export const RECOMMENDATION_ROLES = ["customer", "tradie", "professional", "partner"] as const;
export type RecommendationRole = (typeof RECOMMENDATION_ROLES)[number];

export type Recommendation = {
  id: string;
  author_name: string;
  author_role: RecommendationRole;
  location: string | null;
  trade: string | null;
  body: string;
  rating: number | null;
  created_at: string;
};

export function isRecommendationRole(value: unknown): value is RecommendationRole {
  return typeof value === "string" && (RECOMMENDATION_ROLES as readonly string[]).includes(value);
}

export function parseRecommendationInput(body: Record<string, unknown> | null):
  | { ok: true; honeypot: boolean; value: Omit<Recommendation, "id" | "created_at"> }
  | { ok: false; error: string } {
  if (!body) return { ok: false, error: "Invalid request" };
  const honeypot = typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0;
  const authorName = typeof body.authorName === "string" ? body.authorName.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  const authorRole = body.authorRole;
  const location = typeof body.location === "string" ? body.location.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  const trade = typeof body.trade === "string" ? body.trade.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  const text = typeof body.body === "string" ? body.body.replace(/\r\n/g, "\n").trim().slice(0, 2000) : "";
  const ratingRaw = body.rating;
  const rating =
    ratingRaw === null || ratingRaw === undefined || ratingRaw === ""
      ? null
      : typeof ratingRaw === "number"
        ? ratingRaw
        : Number(ratingRaw);

  if (authorName.length < 2) return { ok: false, error: "Enter your name." };
  if (!isRecommendationRole(authorRole)) return { ok: false, error: "Choose Customer, Tradie, Professional, or Partner." };
  if (text.length < 20) return { ok: false, error: "Write a genuine recommendation of at least 20 characters." };
  if (rating != null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return { ok: false, error: "Rating must be a whole number from 1 to 5." };
  }

  return {
    ok: true,
    honeypot,
    value: {
      author_name: authorName,
      author_role: authorRole,
      location: location || null,
      trade: trade || null,
      body: text,
      rating,
    },
  };
}
