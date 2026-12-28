import Link from "next/link";
import { T } from "@/components/T";
import { AUDIENCE_LANDINGS } from "@/lib/audience-landings";

export function HomeAudienceGuides() {
  return (
    <section className="shell py-8" aria-labelledby="home-audience-heading">
      <h2 id="home-audience-heading" className="text-3xl">
        <T k="homeAudienceTitle" />
      </h2>
      <p className="muted mt-2 mb-5 max-w-3xl leading-7">
        <T k="homeAudienceLead" />
      </p>
      <div className="grid-cards">
        {AUDIENCE_LANDINGS.map((landing) => (
          <Link key={landing.path} href={landing.path} className="card p-5 no-underline">
            <h3 className="text-xl">
              <T k={landing.navKey} />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k={landing.cardKey} />
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
