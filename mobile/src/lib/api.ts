import { SITE_URL } from "@/lib/config";

export type HealthPayload = {
  status?: string;
  operator?: string;
  counts?: {
    live?: {
      tradies?: number;
      openJobs?: number;
      activeQuotes?: number;
      bookings?: number;
    };
  };
};

export type PublicJob = {
  id: string;
  title?: string;
  trade?: string;
  region?: string;
  country?: string;
  suburb?: string;
};

async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`${SITE_URL}${path}`, {
    headers: { accept: "application/json" },
    mode: "cors",
  });
  const data = (await response.json()) as T;
  return data;
}

export async function fetchHealth(): Promise<HealthPayload> {
  return readJson<HealthPayload>("/api/health");
}

export async function fetchOpenJobs(): Promise<PublicJob[]> {
  const data = await readJson<{ jobs?: PublicJob[] }>("/api/jobs/open");
  return Array.isArray(data.jobs) ? data.jobs : [];
}

export async function startDemoSession(role: "customer" | "tradie"): Promise<boolean> {
  const response = await fetch(`${SITE_URL}/api/auth/demo`, {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ role }),
  });
  return response.ok;
}
