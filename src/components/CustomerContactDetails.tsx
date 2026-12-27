"use client";

import { FormEvent, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { customerContactView } from "@/lib/customer-contact";

type CustomerContactDetailsProps = {
  email?: string | null;
  phone?: string | null;
  onPhoneSaved: (phone: string) => void;
};

export function CustomerContactDetails({ email, phone, onPhoneSaved }: CustomerContactDetailsProps) {
  const { t } = useI18n();
  const contact = customerContactView({ email, phone });
  const [editing, setEditing] = useState(!contact.hasPhone);
  const [draftPhone, setDraftPhone] = useState(contact.phone);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/contact", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone: draftPhone }),
      });
      let data: { error?: string; user?: { phone?: string | null } } = {};
      try {
        data = (await res.json()) as { error?: string; user?: { phone?: string | null } };
      } catch {
        data = {};
      }
      if (!res.ok) {
        setError(typeof data.error === "string" && data.error ? data.error : t("contactPhoneSaveError"));
        return;
      }
      const savedPhone = typeof data.user?.phone === "string" ? data.user.phone : draftPhone.trim();
      onPhoneSaved(savedPhone);
      setDraftPhone(savedPhone);
      setEditing(false);
      setNotice(t("contactPhoneSaved"));
    } catch {
      setError(t("contactPhoneSaveError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-5 mt-5 max-w-lg" aria-labelledby="customer-contact-details-heading">
      <h2 id="customer-contact-details-heading" className="text-2xl">
        {t("yourContactDetails")}
      </h2>
      <p className="muted text-sm mt-2 leading-6">{t("yourContactDetailsHelp")}</p>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="muted">{t("contactEmail")}</dt>
          <dd className="mt-1 font-semibold">
            {contact.hasEmail ? <bdi dir="ltr">{contact.email}</bdi> : t("notSupplied")}
          </dd>
        </div>
        <div>
          <dt className="muted">{t("contactPhone")}</dt>
          <dd className="mt-1 font-semibold">
            {contact.hasPhone ? <bdi dir="ltr">{contact.phone}</bdi> : t("notAddedYet")}
          </dd>
        </div>
      </dl>
      {editing ? (
        <form className="mt-4 grid gap-3" onSubmit={onSubmit}>
          <label className="field">
            <span>{contact.hasPhone ? t("updateContactPhone") : t("addContactPhone")}</span>
            <input
              className="input"
              name="phone"
              type="tel"
              autoComplete="tel"
              dir="ltr"
              required
              value={draftPhone}
              onChange={(event) => setDraftPhone(event.target.value)}
            />
          </label>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost" type="submit" disabled={busy}>
              {busy ? "…" : t("saveContactPhone")}
            </button>
            {contact.hasPhone ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setDraftPhone(contact.phone);
                  setEditing(false);
                  setError("");
                }}
              >
                {t("cancelContactPhoneEdit")}
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <div className="mt-4">
          {notice ? <p className="text-sm text-[var(--forest)] mb-3">{notice}</p> : null}
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              setDraftPhone(contact.phone);
              setEditing(true);
              setNotice("");
            }}
          >
            {t("updateContactPhone")}
          </button>
        </div>
      )}
    </section>
  );
}
