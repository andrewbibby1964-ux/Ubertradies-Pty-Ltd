"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { SecretaryContact } from "@/components/SecretaryContact";
import { tradeName } from "@/lib/constants";
import { SECRETARY, secretaryPronoun, type SecretaryVoice } from "@/lib/entity";

type JobDraft = {
  title: string;
  trade: string;
  suburb: string;
  region: string;
  description: string;
  urgency: string;
  deferred: boolean;
};

type Reply = {
  answer: string;
  links: { href: string; label: string }[];
  draft?: string;
  job?: JobDraft;
};

const PROMPTS = [
  "Need a leaking kitchen mixer fixed in Bondi this week",
  "Can I call you about a payment?",
  "Is a tradie government verified?",
  "Need an electrician in Melbourne this week",
  "Can you take a job in Auckland?",
];

export default function SecretaryPage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState<SecretaryVoice>("her");
  const pronoun = secretaryPronoun(voice);

  useEffect(() => {
    const savedVoice = sessionStorage.getItem("ut_secretary_voice");
    if (savedVoice === "her" || savedVoice === "him") setVoice(savedVoice);
    const raw = sessionStorage.getItem("ut_secretary_state");
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as { question?: string; reply?: Reply };
      if (saved.question) setQuestion(saved.question);
      if (saved.reply) setReply(saved.reply);
    } catch {
      sessionStorage.removeItem("ut_secretary_state");
    }
  }, []);

  useEffect(() => {
    function clearRoleError() {
      setError((current) => (current === "Switch to a customer account to post this draft." ? "" : current));
    }
    window.addEventListener("ut-demo-switched", clearRoleError);
    return () => window.removeEventListener("ut-demo-switched", clearRoleError);
  }, []);

  async function ask(nextQuestion: string) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/secretary", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: nextQuestion }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not answer");
      return;
    }
    setReply(data);
    sessionStorage.setItem("ut_secretary_state", JSON.stringify({ question: nextQuestion, reply: data }));
    if (data.job && !data.job.deferred) sessionStorage.setItem("ut_job_draft", JSON.stringify(data.job));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ask(question);
  }

  async function useDraft() {
    if (!reply?.job || reply.job.deferred) return;
    setError("");
    sessionStorage.setItem("ut_job_draft", JSON.stringify(reply.job));
    const me = await fetch("/api/auth/me").then((res) => res.json());
    if (me.user?.role === "tradie" || me.user?.role === "admin") {
      setError("Switch to a customer account to post this draft.");
      return;
    }
    if (!me.user) {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: "customer" }),
      });
      if (!res.ok) {
        router.push("/login");
        return;
      }
    }
    router.push("/jobs/new");
    router.refresh();
  }

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-warn">AI secretary</p>
      <h1 className="text-4xl mt-4">{SECRETARY.name}</h1>
      <p className="muted mt-3 leading-7">
        {SECRETARY.name}, also called {SECRETARY.shortName}, is the Uber Tradies AI secretary. {pronoun.subject === "she" ? "She" : "He"}{" "}
        answers from the trading rules and can draft a job from what you type. {SECRETARY.name} is not a person and not
        legal advice. Email {SECRETARY.email}.{" "}
        {SECRETARY.phone
          ? `Phone ${SECRETARY.phone}.`
          : "A public AI phone number is not connected yet, and callback requests can be left below."}{" "}
        {SECRETARY.name} does not post jobs, contact tradies, or take payments.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className={`btn ${voice === "her" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          aria-pressed={voice === "her"}
          onClick={() => {
            setVoice("her");
            sessionStorage.setItem("ut_secretary_voice", "her");
          }}
        >
          Ask her
        </button>
        <button
          className={`btn ${voice === "him" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          aria-pressed={voice === "him"}
          onClick={() => {
            setVoice("him");
            sessionStorage.setItem("ut_secretary_voice", "him");
          }}
        >
          Ask him
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            className="btn btn-ghost !py-2 !px-3 text-sm"
            type="button"
            onClick={() => {
              setQuestion(prompt);
              void ask(prompt);
            }}
          >
            {prompt}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-3">
        <label className="field">
          <span>Ask a question or describe a job</span>
          <textarea
            className="input min-h-28"
            name="question"
            required
            minLength={3}
            maxLength={500}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "Checking…" : `Ask ${SECRETARY.name}`}
        </button>
      </form>
      {reply ? (
        <div className="card p-6 mt-6">
          <p className="leading-7">{reply.answer}</p>
          {reply.job && !reply.job.deferred ? (
            <dl className="mt-4 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Title</dt>
                <dd>{reply.job.title}</dd>
              </div>
              <div>
                <dt className="font-semibold">Trade</dt>
                <dd>{reply.job.trade ? tradeName(reply.job.trade) : "Confirm on the job form"}</dd>
              </div>
              <div>
                <dt className="font-semibold">Suburb and region</dt>
                <dd>
                  {reply.job.suburb || "Confirm suburb"}
                  {reply.job.region ? `, ${reply.job.region}` : ""}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Urgency</dt>
                <dd>{reply.job.urgency.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="font-semibold">Draft brief</dt>
                <dd className="notice mt-1">{reply.job.description}</dd>
              </div>
            </dl>
          ) : reply.draft ? (
            <p className="notice mt-4">{reply.draft}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {reply.job && !reply.job.deferred ? (
              <button className="btn btn-forest" type="button" onClick={useDraft}>
                Open this draft on the job form
              </button>
            ) : null}
            {reply.links.map((link) => (
              <Link key={link.href} href={link.href} className="btn btn-ghost">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      <SecretaryContact />
    </div>
  );
}
