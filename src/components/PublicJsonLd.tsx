import { JsonLd } from "@/components/JsonLd";
import { publicPageJsonLd, type BreadcrumbItem } from "@/lib/seo";
import { cleanBusinessName } from "@/lib/validate";

export function PublicJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const safeItems = items.map((item) => ({
    ...item,
    name: cleanBusinessName(item.name, 120) || "Uber Tradies",
  }));
  return <JsonLd data={publicPageJsonLd(safeItems)} />;
}
