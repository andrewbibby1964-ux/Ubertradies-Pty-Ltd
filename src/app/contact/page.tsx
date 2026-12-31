import { EntityBoundary } from "@/components/EntityBoundary";
import { JsonLd } from "@/components/JsonLd";
import { OfficialContacts } from "@/components/OfficialContacts";
import { T } from "@/components/T";
import { contactPageJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Official Uber Tradies contacts: Administration +61 420 112 731 and admin@ubertradies.org, Enquiries enquiries@ubertradies.org, Help, Support, Administration & Operations, and Direct / Owner.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd data={contactPageJsonLd()} />
      <h1 className="text-4xl">
        <T k="contactPageTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="contactPageLead" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="officialEmailNote" />
      </p>
      <section className="card p-6 mt-6">
        <p className="leading-7">
          <span className="font-semibold">
            <T k="enquiriesLabel" />:{" "}
          </span>
          <a href="mailto:enquiries@ubertradies.org">enquiries@ubertradies.org</a>
        </p>
        <p className="mt-2 leading-7">
          <span className="font-semibold">
            <T k="supportLabel" />:{" "}
          </span>
          <a href="mailto:support@ubertradies.org">support@ubertradies.org</a>
        </p>
        <div className="mt-4">
          <OfficialContacts />
        </div>
      </section>
      <EntityBoundary />
    </div>
  );
}
