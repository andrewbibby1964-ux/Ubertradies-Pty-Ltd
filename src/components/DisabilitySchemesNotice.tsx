import { T } from "@/components/T";

export function DisabilitySchemesNotice() {
  return (
    <section className="card p-6 mt-8" id="disability-support-schemes">
      <h2 className="text-2xl">
        <T k="disabilitySchemesTitle" />
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="disabilitySchemesLead" />
      </p>
      <ul className="mt-4 grid gap-2 leading-7">
        <li>
          <T k="disabilitySchemesAustralia" />
        </li>
        <li>
          <T k="disabilitySchemesUk" />
        </li>
        <li>
          <T k="disabilitySchemesUs" />
        </li>
        <li>
          <T k="disabilitySchemesCanada" />
        </li>
        <li>
          <T k="disabilitySchemesNz" />
        </li>
        <li>
          <T k="disabilitySchemesInternational" />
        </li>
      </ul>
      <p className="notice mt-4 leading-7">
        <T k="disabilitySchemesDisclaimer" />
      </p>
    </section>
  );
}
