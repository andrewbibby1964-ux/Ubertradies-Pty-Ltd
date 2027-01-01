import Link from "next/link";
import { T } from "@/components/T";

export function UponHighlight() {
  return (
    <section className="shell py-6" id="upon-pledge">
      <div className="card panel-forest p-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr] items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide opacity-80">
            <T k="uponHomeBadge" />
          </p>
          <h2 className="text-3xl mt-2">
            <T k="uponHomeTitle" />
          </h2>
          <p className="mt-3 leading-7 opacity-95">
            <T k="uponHomeBody" />
          </p>
          <p className="mt-3 text-sm leading-6 font-semibold">
            <T k="uponFounderStatement" />
          </p>
          <p className="mt-3 text-sm leading-6 opacity-90">
            <T k="uponHomeDisclaimer" />
          </p>
        </div>
        <div className="flex lg:justify-end">
          <Link href="/upon" className="btn btn-primary">
            <T k="uponHomeCta" />
          </Link>
        </div>
      </div>
    </section>
  );
}
