"use client";

import Link from "next/link";
import { useState } from "react";
import { STARTING_POINTS } from "@/lib/roadmap";

export function StartingPoints() {
  const [selected, setSelected] = useState<string | null>(null);
  const current = STARTING_POINTS.find((item) => item.id === selected) ?? null;

  return (
    <section className="mt-10" id="starting-points" aria-labelledby="starting-points-heading">
      <h2 id="starting-points-heading" className="text-3xl">
        Start where you are
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        Choose the description closest to your current situation. Your choice stays on this page and is not saved or
        sent. Each option opens public guidance and live marketplace links. This is not a skills test and it is not a
        promise of work.
      </p>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {STARTING_POINTS.map((item) => {
          const active = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`card p-5 text-left ${active ? "ring-2 ring-[var(--forest)]" : ""}`}
              aria-pressed={active}
              onClick={() => setSelected(active ? null : item.id)}
            >
              <p className="text-sm font-semibold text-[var(--forest)]">
                {item.step} · {item.title}
              </p>
              <p className="mt-2 leading-6">{item.prompt}</p>
            </button>
          );
        })}
      </div>
      <div className="card mt-5 p-6" aria-live="polite">
        {current ? (
          <>
            <p className="text-sm font-semibold text-[var(--forest)]">{current.step} · Guidance</p>
            <h3 className="text-2xl mt-1">{current.heading}</h3>
            <p className="muted mt-2 leading-7">{current.body}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {current.links.map((link) => (
                <Link key={link.href} href={link.href} className="btn btn-primary">
                  {link.label}
                </Link>
              ))}
              <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)}>
                Clear choice
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-2xl">Your public next step</h3>
            <p className="muted mt-2 leading-7">Choose one option to reveal a starting point.</p>
          </>
        )}
      </div>
    </section>
  );
}
