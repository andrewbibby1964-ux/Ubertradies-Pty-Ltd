import { supportContactFromEnv } from "@/lib/support-contact";

export function SupportCallButton({ compact = false }: { compact?: boolean }) {
  const contact = supportContactFromEnv();
  if (!contact) return null;
  return (
    <span className={compact ? "inline-flex flex-col gap-0.5" : "inline-flex flex-wrap items-center gap-2"}>
      <a className="btn btn-primary tap-target" href={`tel:${contact.phoneTel}`}>
        Call Uber Tradies
      </a>
      {contact.hours ? <span className="muted text-xs leading-5">{contact.hours}</span> : null}
    </span>
  );
}

export function SupportCallFab() {
  const contact = supportContactFromEnv();
  if (!contact) return null;
  return (
    <a
      className="support-call-fab btn btn-primary"
      href={`tel:${contact.phoneTel}`}
      aria-label={`Call Uber Tradies on ${contact.phoneDisplay}`}
    >
      Call Uber Tradies
    </a>
  );
}
