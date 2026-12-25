import Link from "next/link";
import { T } from "@/components/T";

const CAN_ITEMS = [
  { title: "verifyCanBusinessTitle", body: "verifyCanBusinessBody" },
  { title: "verifyCanRegistersTitle", body: "verifyCanRegistersBody" },
  { title: "verifyCanDocumentsTitle", body: "verifyCanDocumentsBody" },
] as const;

const CANNOT_ITEMS = [
  { title: "verifyCannotInsuranceTitle", body: "verifyCannotInsuranceBody" },
  { title: "verifyCannotIdentityTitle", body: "verifyCannotIdentityBody" },
  { title: "verifyCannotSuitabilityTitle", body: "verifyCannotSuitabilityBody" },
] as const;

export function VerifyScopeSection() {
  return (
    <section className="mt-8" id="what-we-can-verify">
      <h2 className="text-3xl">
        <T k="verifySectionTitle" />
      </h2>
      <p className="muted mt-2 leading-7">
        <T k="verifySectionLead" />
      </p>
      <div className="card p-6 mt-5">
        <h3 className="text-2xl">
          <T k="verifyCanTitle" />
        </h3>
        <div className="mt-4 grid gap-4">
          {CAN_ITEMS.map((item) => (
            <article key={item.title}>
              <h4 className="text-lg font-semibold">
                <T k={item.title} />
              </h4>
              <p className="muted mt-1 leading-7">
                <T k={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>
      <div className="card p-6 mt-4">
        <h3 className="text-2xl">
          <T k="verifyCannotTitle" />
        </h3>
        <div className="mt-4 grid gap-4">
          {CANNOT_ITEMS.map((item) => (
            <article key={item.title}>
              <h4 className="text-lg font-semibold">
                <T k={item.title} />
              </h4>
              <p className="muted mt-1 leading-7">
                <T k={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VerifyScopeSummary() {
  return (
    <p className="notice mt-4 leading-7">
      <T k="verifySummary" />{" "}
      <Link href="/safety#what-we-can-verify">
        <T k="verifyReadFull" />
      </Link>
    </p>
  );
}
