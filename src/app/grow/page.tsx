import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Grow Your Business with Uber Tradies",
  description:
    "How trade and service businesses register, build a profile, receive enquiries, quote, and build a reputation on Uber Tradies.",
  path: "/grow",
});

const STEPS = [
  ["growRegisterTitle", "growRegisterBody"],
  ["growProfileTitle", "growProfileBody"],
  ["growFindTitle", "growFindBody"],
  ["growWorkTitle", "growWorkBody"],
  ["growReputationTitle", "growReputationBody"],
  ["growFeesTitle", "growFeesBody"],
] as const;

export default function GrowPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Grow Your Business with Uber Tradies",
        }}
      />
      <h1 className="text-4xl">
        <T k="growTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="growLead" />
      </p>
      <p className="muted mt-3 leading-7">
        <T k="growOperator" vars={{ entity: OPERATOR.legalName }} />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/register?role=provider" className="btn btn-primary">
          <T k="homeRegisterFree" />
        </Link>
        <Link href="/how-it-works" className="btn btn-ghost">
          <T k="navHowItWorks" />
        </Link>
      </div>
      <div className="mt-8 grid gap-4">
        {STEPS.map(([title, body]) => (
          <section key={title} className="card p-5">
            <h2 className="text-2xl">
              <T k={title} />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k={body} />
            </p>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm">
        <Link href="/login?role=tradie&next=/payments">
          <T k="growFeesSignIn" />
        </Link>
      </p>
    </div>
  );
}
