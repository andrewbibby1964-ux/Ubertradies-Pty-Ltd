import { isUuid } from "./validate";

export function tradieSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "provider"
  );
}

export function tradiePublicPath(id: string, businessName: string): string {
  return `/tradies/${tradieSlug(businessName)}-${id}`;
}

export function tradieIdFromParam(value: string): string {
  if (isUuid(value)) return value;
  const match = value.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  return match?.[0] ?? value;
}
