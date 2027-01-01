import Link from "next/link";
import { T } from "@/components/T";

export function HomeCheckProvider() {
  return (
    <section className="shell py-8" aria-labelledby="home-check-provider-heading">
      <h2 id="home-check-provider-heading" className="text-3xl">
        <T k="homeCheckProviderTitle" />
      </h2>
      <p className="muted mt-2 leading-7 max-w-3xl">
        <T k="homeCheckProviderLead" />
      </p>
      <div className="grid gap-4 mt-5 md:grid-cols-2">
        <article className="card p-6">
          <h3 className="text-xl">
            <T k="homeCheckOperatorTitle" />
          </h3>
          <p className="muted mt-2 leading-7">
            <T k="homeCheckOperatorBody" />
          </p>
        </article>
        <article className="card p-6">
          <h3 className="text-xl">
            <T k="homeCheckGovernmentTitle" />
          </h3>
          <p className="muted mt-2 leading-7">
            <T k="homeCheckGovernmentBody" />
          </p>
        </article>
      </div>
      <p className="mt-4">
        <Link href="/safety" className="font-semibold tap-target">
          <T k="homeCheckReadSafety" />
        </Link>
      </p>
    </section>
  );
}
