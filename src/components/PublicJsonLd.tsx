import { JsonLd } from "@/components/JsonLd";
import { publicPageJsonLd, type BreadcrumbItem } from "@/lib/seo";

export function PublicJsonLd({ items }: { items: BreadcrumbItem[] }) {
  return <JsonLd data={publicPageJsonLd(items)} />;
}
