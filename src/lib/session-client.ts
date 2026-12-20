export type SessionPayload = {
  user: {
    id: string;
    email?: string;
    name: string;
    role: string;
    isDemo?: boolean;
  } | null;
  operator: boolean;
};

export async function fetchSession(retries = 4): Promise<SessionPayload> {
  let last: SessionPayload = { user: null, operator: false };
  for (let attempt = 0; attempt < retries; attempt += 1) {
    const response = await fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" });
    const data = (await response.json()) as { user?: SessionPayload["user"]; operator?: boolean };
    last = { user: data.user ?? null, operator: Boolean(data.operator) };
    if (last.user || last.operator) return last;
    if (attempt < retries - 1) {
      await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)));
    }
  }
  return last;
}
