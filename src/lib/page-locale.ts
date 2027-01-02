import { localeFromMetadataSearch } from "./seo";

export async function localeFromPageSearch(
  searchParams?: Promise<{ lang?: string | string[] }> | { lang?: string | string[] },
) {
  const resolved = searchParams ? await searchParams : undefined;
  return localeFromMetadataSearch(resolved);
}
