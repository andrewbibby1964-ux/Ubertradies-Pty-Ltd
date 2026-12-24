import { EntityBoundary } from "@/components/EntityBoundary";
import { JsonLd } from "@/components/JsonLd";
import { OfficialContacts } from "@/components/OfficialContacts";
import { T } from "@/components/T";
import { contactPageJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Official Uber Tradies contacts: Enquiries +61 420 112 731 and enquiries@ubertradies.org, Help, Support, Administration admin@ubertradies.org, Administration & Operations, and Direct / Owner.",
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
      <section className="card p-6 mt-6">
        <OfficialContacts />
      </section>
      <EntityBoundary />
    </div>
  );
}
