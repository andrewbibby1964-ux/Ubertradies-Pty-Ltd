"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { faqSectionsForViewer } from "@/lib/faq";
import { useI18n } from "./I18nProvider";
import { OfficialContacts } from "./OfficialContacts";
import { T } from "./T";

export function FaqBoard({ showTradiePricing = false }: { showTradiePricing?: boolean }) {
  const { t } = useI18n();
  const sections = faqSectionsForViewer(showTradiePricing);
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [searchOpenIds, setSearchOpenIds] = useState<Record<string, boolean>>({});
  const tokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query],
  );
  const searching = tokens.length > 0;

  const visibleSections = useMemo(() => {
    return sections.map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!searching) return true;
        const haystack = `${t(item.questionKey)} ${t(item.answerKey)} ${t(section.titleKey)}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      }),
    })).filter((section) => section.items.length > 0);
  }, [searching, sections, t, tokens]);

  const visibleIds = visibleSections.flatMap((section) => section.items.map((item) => item.id));

  function setAll(open: boolean) {
    const apply = (current: Record<string, boolean>) => {
      const next = { ...current };
      for (const id of visibleIds) next[id] = open;
      return next;
    };
    if (searching) setSearchOpenIds(apply);
    else setOpenIds(apply);
  }

  return (
    <div>
      <div className="card p-5 mt-6">
        <label className="field" htmlFor="faq-search">
          <span>
            <T k="faqSearchLabel" />
          </span>
          <input
            id="faq-search"
            className="input"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchOpenIds({});
            }}
            placeholder={t(showTradiePricing ? "faqSearchPlaceholder" : "faqSearchPlaceholderPublic")}
            autoComplete="off"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost text-sm" onClick={() => setAll(true)}>
            <T k="faqOpenAll" />
          </button>
          <button type="button" className="btn btn-ghost text-sm" onClick={() => setAll(false)}>
            <T k="faqCloseAll" />
          </button>
        </div>
      </div>

      <nav className="faq-jump mt-6" aria-label={t("faqJumpLabel")}>
        <p className="text-sm font-semibold">{t("faqJumpLabel")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {sections.map((section) => (
            <a key={section.id} href={`#faq-${section.id}`} className="btn btn-ghost text-sm">
              {t(section.titleKey)}
            </a>
          ))}
        </div>
      </nav>

      {visibleSections.length === 0 ? (
        <p className="notice mt-6 leading-7">
          <T k="faqNoResults" />
        </p>
      ) : (
        visibleSections.map((section) => (
          <section key={section.id} id={`faq-${section.id}`} className="faq-section mt-10">
            <h2 className="text-3xl">{t(section.titleKey)}</h2>
            <div className="mt-4 grid gap-3">
              {section.items.map((item) => {
                const open = searching ? searchOpenIds[item.id] !== false : Boolean(openIds[item.id]);
                return (
                  <details
                    key={item.id}
                    id={`faq-${item.id}`}
                    className="card faq-item p-5"
                    open={open}
                    onToggle={(event) => {
                      const nextOpen = event.currentTarget.open;
                      const setter = searching ? setSearchOpenIds : setOpenIds;
                      setter((current) =>
                        current[item.id] === nextOpen ? current : { ...current, [item.id]: nextOpen },
                      );
                    }}
                  >
                    <summary className="faq-summary">
                      <span>{t(item.questionKey)}</span>
                    </summary>
                    <p className="muted mt-3 leading-7">{t(item.answerKey)}</p>
                    {item.id === "contact" ? (
                      <div className="mt-4">
                        <OfficialContacts />
                      </div>
                    ) : null}
                    {item.id === "readiness" ? (
                      <p className="mt-4">
                        <Link href="/readiness" className="btn btn-primary">
                          <T k="openReadiness" />
                        </Link>
                      </p>
                    ) : null}
                  </details>
                );
              })}
            </div>
          </section>
        ))
      )}

      <section className="card p-6 mt-10">
        <h2 className="text-3xl">
          <T k="faqCtaTitle" />
        </h2>
        <p className="muted mt-2 leading-7">
          <T k={showTradiePricing ? "faqCtaLead" : "faqCtaLeadPublic"} />
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/post-job" className="btn btn-primary">
            <T k="postJob" />
          </Link>
          <Link href="/register" className="btn btn-forest">
            <T k="navJoin" />
          </Link>
          {showTradiePricing ? (
            <>
              <Link href="/pricing" className="btn btn-ghost">
                <T k="navCredits" />
              </Link>
              <Link href="/benchmarks" className="btn btn-ghost">
                <T k="navBenchmarks" />
              </Link>
            </>
          ) : (
            <Link href="/login?next=/payments" className="btn btn-ghost">
              <T k="navTradieSignIn" />
            </Link>
          )}
          <Link href="/contact" className="btn btn-ghost">
            <T k="contactPageTitle" />
          </Link>
        </div>
      </section>
    </div>
  );
}
