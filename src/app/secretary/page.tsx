"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { SecretaryContact } from "@/components/SecretaryContact";
import { VoiceDictateButton } from "@/components/VoiceDictateButton";
import { useI18n } from "@/components/I18nProvider";
import { SECRETARY } from "@/lib/entity";

type JobDraft = {
  title: string;
  trade: string;
  suburb: string;
  region: string;
  description: string;
  urgency: string;
  deferred: boolean;
  budget?: string;
  timing?: string;
  photos?: string;
};

type ListingDraft = {
  businessName: string;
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
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  reply?: Reply;
};

const PROMPTS = [
  "My deck is rotting and I need someone in Gosford to fix it before Easter",
  "I'm an electrician in Newcastle. Help me write my listing",
  "How many credits does it cost to quote on a job?",
] as const;

function speakReply(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-AU";
  const voices = window.speechSynthesis.getVoices();
  const match =
    voices.find((voice) => voice.lang.toLowerCase() === "en-au") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
  if (match) utterance.voice = match;
  window.speechSynthesis.speak(utterance);
}

export default function SecretaryPage() {
  const { t } = useI18n();
  const router = useRouter();
  const inputId = useId();
  const logRef = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [listenSupported, setListenSupported] = useState(false);

  useEffect(() => {
    setListenSupported(typeof window !== "undefined" && Boolean(window.speechSynthesis));
    const raw = sessionStorage.getItem("ut_secretary_chat");
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(saved)) setMessages(saved);
    } catch {
      sessionStorage.removeItem("ut_secretary_chat");
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("ut_secretary_chat", JSON.stringify(messages));
    logRef.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function ask(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (trimmed.length < 3 || busy) return;
    setBusy(true);
    setError("");
    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    const history = messages.map((item) => ({ role: item.role, text: item.text }));
    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    const res = await fetch("/api/secretary", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: trimmed, history }),
    });
    const data = (await res.json()) as Reply & { error?: string };
    setBusy(false);
    if (!res.ok) {
      setError(data.error || t("couldNotAnswer"));
      return;
    }
    const assistantMessage: ChatMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      text: data.answer,
      reply: data,
    };
    setMessages((current) => [...current, assistantMessage]);
    if (data.job && !data.job.deferred) sessionStorage.setItem("ut_job_draft", JSON.stringify(data.job));
    if (data.listing) sessionStorage.setItem("ut_listing_draft", JSON.stringify(data.listing));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ask(question);
  }

  async function applyJobDraft(job: JobDraft) {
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

  function applyListingDraft(listing: ListingDraft) {
    sessionStorage.setItem("ut_listing_draft", JSON.stringify(listing));
    const params = new URLSearchParams({ role: "provider" });
    if (listing.trade) params.set("trade", listing.trade);
    router.push(`/register?${params.toString()}`);
  }

  return (
    <div className="shell secretary-chat py-6 sm:py-10 max-w-3xl">
      <p className="badge badge-warn">{t("secretaryTitle")}</p>
      <h1 className="text-3xl sm:text-4xl mt-4">{SECRETARY.displayName}</h1>
      <p className="muted mt-3 leading-7">
        {t("secretaryLead", {
          name: SECRETARY.displayName,
          pronoun: "It",
          phone: SECRETARY.phone,
        })}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            className="btn btn-ghost !py-2 !px-3 text-sm tap-target"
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

      <div
        ref={logRef}
        className="secretary-log card mt-6"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={t("secretaryChatLog")}
      >
        {messages.length === 0 ? <p className="muted leading-7">{t("secretaryChatEmpty")}</p> : null}
        {messages.map((message) => (
          <article key={message.id} className={`secretary-bubble ${message.role === "user" ? "is-user" : "is-assistant"}`}>
            <p className="secretary-role">{message.role === "user" ? t("secretaryYou") : SECRETARY.displayName}</p>
            <p className="leading-7 whitespace-pre-wrap">{message.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {listenSupported && message.role === "assistant" ? (
                <button
                  className="btn btn-ghost tap-target"
                  type="button"
                  onClick={() => speakReply(message.text)}
                >
                  {t("secretaryListen")}
                </button>
              ) : null}
              {message.reply?.job && !message.reply.job.deferred ? (
                <button className="btn btn-forest tap-target" type="button" onClick={() => void applyJobDraft(message.reply!.job!)}>
                  {t("openDraftOnJobForm")}
                </button>
              ) : null}
              {message.reply?.listing ? (
                <button
                  className="btn btn-forest tap-target"
                  type="button"
                  onClick={() => applyListingDraft(message.reply!.listing!)}
                >
                  {t("openDraftOnRegisterForm")}
                </button>
              ) : null}
              {message.reply?.links.map((link) => (
                <Link key={`${message.id}-${link.href}`} href={link.href} className="btn btn-ghost tap-target">
                  {link.label}
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>

      <form onSubmit={onSubmit} className="secretary-composer card p-4 sm:p-6 mt-4 grid gap-3">
        <label className="field" htmlFor={inputId}>
          <span>{t("secretaryChatInput")}</span>
          <textarea
            id={inputId}
            className="input min-h-24"
            name="question"
            required
            minLength={3}
            maxLength={2000}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </label>
        {error ? (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <VoiceDictateButton label={t("secretaryMicStart")} onText={setQuestion} />
          <button className="btn btn-primary tap-target" disabled={busy} type="submit">
            {busy ? t("checking") : t("askSecretary", { name: SECRETARY.displayName })}
          </button>
        </div>
      </form>
      <SecretaryContact />
    </div>
  );
}
