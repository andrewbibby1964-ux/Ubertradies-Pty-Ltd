"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { SecretaryContact } from "@/components/SecretaryContact";
import { useI18n } from "@/components/I18nProvider";
import { VoiceDictateButton } from "@/components/VoiceDictateButton";
import { SECRETARY, secretaryPronoun, type SecretaryVoice } from "@/lib/entity";

type JobDraft = {
  title: string;
  trade: string;
  suburb: string;
  region: string;
  description: string;
  urgency: string;
  deferred: boolean;
  budgetMax?: string;
  timing?: string;
  photos?: string;
};

type ListingDraft = {
  businessName: string;
  category: string;
  trade: string;
  serviceAreas: string;
  about: string;
  services: string;
  availability: string;
  detailsToHaveReady: string;
};

type Reply = {
  answer: string;
  links: { href: string; label: string }[];
  draft?: string;
  job?: JobDraft;
  listing?: ListingDraft;
  jobDraftText?: string;
  listingDraftText?: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  reply?: Reply;
};

function DraftFields({ text }: { text: string }) {
  const rows = text.split("\n").map((line) => {
    const splitAt = line.indexOf(":");
    if (splitAt < 0) return { label: "", value: line };
    return { label: line.slice(0, splitAt), value: line.slice(splitAt + 1).trim() };
  });
  return (
    <dl className="notice mt-3 secretary-draft">
      {rows.map((row) => (
        <div key={`${row.label}-${row.value}`}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const PROMPTS = [
  "promptDeck",
  "promptListing",
  "promptCredits",
  "promptBadge",
  "promptDispute",
  "promptGas",
  "promptCost",
] as const;

export default function SecretaryPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState<SecretaryVoice>("her");
  const endRef = useRef<HTMLDivElement | null>(null);
  const pronoun = secretaryPronoun(voice);

  useEffect(() => {
    const savedVoice = sessionStorage.getItem("ut_secretary_voice");
    if (savedVoice === "her" || savedVoice === "him") setVoice(savedVoice);
    const raw = sessionStorage.getItem("ut_secretary_chat");
    if (raw) {
      try {
        const saved = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(saved)) setMessages(saved);
      } catch {
        sessionStorage.removeItem("ut_secretary_chat");
      }
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("ut_secretary_chat", JSON.stringify(messages));
    if (messages.length) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => {
    function clearRoleError() {
      setError((current) => (current === "Switch to a customer account to post this draft." ? "" : current));
    }
    window.addEventListener("ut-demo-switched", clearRoleError);
    return () => window.removeEventListener("ut-demo-switched", clearRoleError);
  }, []);

  async function ask(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (trimmed.length < 3 || busy) return;
    setBusy(true);
    setError("");
    const history = messages.map((item) => ({ role: item.role, content: item.content }));
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setQuestion("");
    const res = await fetch("/api/secretary", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: trimmed, history }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || t("couldNotAnswer"));
      return;
    }
    setMessages((current) => [...current, { role: "assistant", content: data.answer, reply: data }]);
    if (data.job && !data.job.deferred) sessionStorage.setItem("ut_job_draft", JSON.stringify(data.job));
    if (data.listing) sessionStorage.setItem("ut_provider_draft", JSON.stringify(data.listing));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ask(question);
  }

  async function openJobDraft(job: JobDraft) {
    if (job.deferred) return;
    setError("");
    sessionStorage.setItem("ut_job_draft", JSON.stringify(job));
    const me = await fetch("/api/auth/me").then((res) => res.json());
    if (me.user?.role === "tradie" || me.user?.role === "admin") {
      setError(t("switchCustomerForDraft"));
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

  function openListingDraft(listing: ListingDraft) {
    sessionStorage.setItem("ut_provider_draft", JSON.stringify(listing));
    const trade = listing.trade ? `&trade=${encodeURIComponent(listing.trade)}` : "";
    router.push(`/register?role=provider${trade}`);
  }

  return (
    <div className="shell secretary-chat py-6 sm:py-10 max-w-3xl">
      <p className="badge badge-warn">{t("secretaryTitle")}</p>
      <h1 className="text-3xl sm:text-4xl mt-4">{SECRETARY.displayName}</h1>
      <p className="muted mt-3 leading-7">
        {t("secretaryLead", {
          name: SECRETARY.displayName,
          pronoun: pronoun.subject === "she" ? "She" : "He",
          phone: SECRETARY.phone,
        })}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className={`btn tap-target ${voice === "her" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          aria-pressed={voice === "her"}
          onClick={() => {
            setVoice("her");
            sessionStorage.setItem("ut_secretary_voice", "her");
          }}
        >
          {t("askHer")}
        </button>
        <button
          className={`btn tap-target ${voice === "him" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          aria-pressed={voice === "him"}
          onClick={() => {
            setVoice("him");
            sessionStorage.setItem("ut_secretary_voice", "him");
          }}
        >
          {t("askHim")}
        </button>
        {messages.length ? (
          <button
            className="btn btn-ghost tap-target"
            type="button"
            onClick={() => {
              setMessages([]);
              sessionStorage.removeItem("ut_secretary_chat");
            }}
          >
            {t("secretaryNewChat")}
          </button>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            className="btn btn-ghost tap-target !py-2 !px-3 text-sm"
            type="button"
            onClick={() => {
              const text = t(prompt);
              setQuestion(text);
              void ask(text);
            }}
          >
            {t(prompt)}
          </button>
        ))}
      </div>

      <div className="secretary-thread card mt-6" aria-live="polite" aria-label={t("secretaryChatLabel", { name: SECRETARY.displayName })}>
        {messages.length === 0 ? (
          <p className="muted leading-7">Ask a question, or tap an example above.</p>
        ) : (
          messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`secretary-bubble ${message.role === "user" ? "is-user" : "is-assistant"}`}>
              <p className="secretary-bubble-label">{message.role === "user" ? t("secretaryYou") : SECRETARY.displayName}</p>
              <p className="leading-7 whitespace-pre-wrap">{message.content}</p>
              {message.reply?.jobDraftText ? <DraftFields text={message.reply.jobDraftText} /> : null}
              {message.reply?.listingDraftText ? <DraftFields text={message.reply.listingDraftText} /> : null}
              {message.reply ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.reply.job && !message.reply.job.deferred ? (
                    <button className="btn btn-forest tap-target" type="button" onClick={() => void openJobDraft(message.reply!.job!)}>
                      {t("openDraftOnJobForm")}
                    </button>
                  ) : null}
                  {message.reply.listing ? (
                    <button className="btn btn-forest tap-target" type="button" onClick={() => openListingDraft(message.reply!.listing!)}>
                      {t("secretaryOpenListingForm")}
                    </button>
                  ) : null}
                  {message.reply.links.map((link) => (
                    <Link key={link.href} href={link.href} className="btn btn-ghost tap-target">
                      {link.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </article>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="card secretary-composer p-4 sm:p-6 mt-4 grid gap-3">
        <label className="field">
          <span>{t("description")}</span>
          <textarea
            className="input min-h-28"
            name="question"
            required
            minLength={3}
            maxLength={2000}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <VoiceDictateButton
            label={t("secretaryDictate")}
            onText={(text) => setQuestion((current) => (current ? `${current} ${text}` : text))}
          />
          <button className="btn btn-primary tap-target" disabled={busy} type="submit">
            {busy ? t("checking") : t("askSecretary", { name: SECRETARY.displayName })}
          </button>
        </div>
      </form>
      <SecretaryContact />
    </div>
  );
}
