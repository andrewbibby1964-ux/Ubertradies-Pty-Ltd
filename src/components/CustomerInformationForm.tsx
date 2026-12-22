"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AccessState = {
  signedIn: boolean;
  role: string | null;
  demo: boolean;
  paidPack: boolean;
};

const ACTIONS = [
  {
    id: "quote",
    title: "Request a quote",
    body: "Customers describe the work and ask providers worldwide to quote. A live quote request uses platform credits.",
    href: "/jobs/new?intent=quote",
    cta: "Request a quote",
  },
  {
    id: "service",
    title: "Sign up for a service",
    body: "Customers create an account, then sign up for a lawful service, training pathway, or professional listing.",
    href: "/jobs/new?intent=service",
    guestHref: "/register?role=customer&next=/jobs/new?intent=service",
    cta: "Sign up for a service",
  },
  {
    id: "contact",
    title: "Request contact",
    body: "Customers request contact with a provider after a platform fee, commission, or credit pack is purchased. Job settlement stays off-platform.",
    href: "/jobs/new?intent=contact",
    cta: "Request contact",
  },
] as const;

export function CustomerInformationForm() {
  const [access, setAccess] = useState<AccessState>({
    signedIn: false,
    role: null,
    demo: false,
    paidPack: false,
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [meRes, creditsRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/credits")]);
        const me = await meRes.json();
        const credits = await creditsRes.json();
        if (cancelled) return;
        setAccess({
          signedIn: Boolean(me.user),
          role: me.user?.role ?? null,
          demo: Boolean(me.user?.isDemo),
          paidPack: Boolean(credits.paidPack),
        });
      } catch {
        if (!cancelled) {
          setAccess({ signedIn: false, role: null, demo: false, paidPack: false });
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const contactUnlocked = access.demo || access.paidPack;

  return (
    <section className="mt-10" id="customer-information" aria-labelledby="customer-information-heading">
      <h2 id="customer-information-heading" className="text-3xl">
        Customer information form
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        Customers request a quote, sign up for a service, or request contact. Contact opens after a platform fee,
        commission, or credit pack is purchased. Sample and demo requests stay labelled and are never charged. Uber
        Tradies does not employ people, automatically verify licences, or guarantee work.
      </p>
      <div className="grid-cards mt-5">
        {ACTIONS.map((action) => {
          const contactLocked = action.id === "contact" && !contactUnlocked;
          const href =
            action.id === "service" && !access.signedIn
              ? action.guestHref
              : contactLocked
                ? access.signedIn
                  ? "/payments?intent=contact"
                  : "/login?next=/payments?intent=contact"
                : action.href;
          return (
            <article key={action.id} className="card p-5">
              <h3 className="text-xl">{action.title}</h3>
              <p className="muted text-sm mt-2 leading-6">{action.body}</p>
              {contactLocked ? (
                <p className="notice mt-3 text-sm leading-6">
                  Buy a credit pack first. Contact stays closed until that platform fee is paid.
                </p>
              ) : null}
              <Link href={href} className="btn btn-primary mt-4">
                {contactLocked ? "Buy a credit pack to request contact" : action.cta}
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
