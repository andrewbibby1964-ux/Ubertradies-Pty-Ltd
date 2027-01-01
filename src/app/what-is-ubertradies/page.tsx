import { JsonLd } from "@/components/JsonLd";
import {
  WHAT_IS_UBERTRADIES_BODY,
  WHAT_IS_UBERTRADIES_DEFINITION,
  WHAT_IS_UBERTRADIES_PATH,
  WHAT_IS_UBERTRADIES_TITLE,
  pageMetadata,
  whatIsUbertradiesJsonLd,
} from "@/lib/seo";

export const metadata = pageMetadata({
  title: WHAT_IS_UBERTRADIES_TITLE,
  description: WHAT_IS_UBERTRADIES_DEFINITION,
  path: WHAT_IS_UBERTRADIES_PATH,
  absoluteTitle: true,
});

export default function WhatIsUbertradiesPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd data={whatIsUbertradiesJsonLd()} />
      <h1 className="text-4xl">{WHAT_IS_UBERTRADIES_TITLE}</h1>
      <p className="muted mt-3 leading-7">{WHAT_IS_UBERTRADIES_DEFINITION}</p>
      <div className="mt-8 grid gap-4">
        {WHAT_IS_UBERTRADIES_BODY.map((paragraph) => (
          <section key={paragraph} className="card p-6">
            <p className="leading-7">{paragraph}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
