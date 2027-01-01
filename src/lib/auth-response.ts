export type AuthApiPayload = {
  error?: string;
  code?: string;
  user?: { role?: string };
};

export async function readAuthApiResponse(response: Response): Promise<AuthApiPayload> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {};
  }
  try {
    const data = (await response.json()) as unknown;
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return data as AuthApiPayload;
  } catch {
    return {};
  }
}

export function authApiErrorMessage(
  response: Response,
  data: AuthApiPayload,
  fallback: string,
): string {
  if (typeof data.error === "string" && data.error.trim() !== "") return data.error;
  if (response.status === 402 || response.status === 503) {
    return "The site is temporarily unavailable. Please try again in a few minutes.";
  }
  return fallback;
}
