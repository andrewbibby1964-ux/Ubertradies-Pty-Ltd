"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { isNotApplicable, NOT_APPLICABLE } from "@/lib/credentials";
import type { ClientProfile } from "@/lib/types";

export default function CustomerProfilePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [websiteNa, setWebsiteNa] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [deliveryChannel, setDeliveryChannel] = useState<LeadDeliveryChannel>("email");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(async (data) => {
        if (!data.user) {
          router.push("/login");
          return;
        }
        if (data.user.role !== "customer") {
          setError("Switch to a client account to edit this profile.");
          return;
        }
        setPhone(data.user.phone || "");
        setEmail(data.user.email || "");
        setDeliveryChannel(
          data.user.leadDeliveryChannel === "sms" || data.user.leadDeliveryChannel === "both"
            ? data.user.leadDeliveryChannel
            : "email",
        );
        const res = await fetch("/api/customer/profile");
        const payload = await res.json();
        setProfile(payload.profile);
        setWebsiteNa(isNotApplicable(payload.profile?.website_url));
        setWebsiteUrl(isNotApplicable(payload.profile?.website_url) ? "" : payload.profile?.website_url || "");
        setReady(true);
      });
  }, [router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/customer/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        bio: form.get("bio"),
        websiteUrl: websiteNa ? NOT_APPLICABLE : form.get("websiteUrl"),
        phone,
        leadDeliveryChannel: deliveryChannel,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save profile");
      return;
    }
    setProfile(data.profile);
    setNotice("Profile saved.");
  }

  if (error && !ready) return <div className="shell py-10 notice">{error}</div>;
  if (!ready) return <div className="shell py-10 muted">{t("loadingRecords")}</div>;

  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">{t("editClientProfile")}</h1>
      <p className="muted mt-2 leading-7">
        Add a bio and website so contractors can get to know you. Providers on your jobs can open this information, and
        they can visit the website if you register one.
      </p>
      <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
        <LeadDeliveryFields
          channel={deliveryChannel}
          onChannelChange={setDeliveryChannel}
          email={email}
          phone={phone}
          onPhoneChange={setPhone}
          variant="customer"
        />
        <label className="field">
          <span>Bio</span>
          <textarea
            className="input min-h-28"
            name="bio"
            maxLength={4000}
            defaultValue={profile?.bio || ""}
            placeholder="Tell contractors who you are and what you need help with."
          />
        </label>
        <label className="field">
          <span>Website</span>
          <input
            className="input"
            name="websiteUrl"
            type="text"
            inputMode="url"
            placeholder="https://example.com"
            value={websiteNa ? NOT_APPLICABLE : websiteUrl}
            disabled={websiteNa}
            onChange={(event) => setWebsiteUrl(event.target.value)}
          />
          <span className="muted text-sm leading-6">
            Contractors can open this website from your client information. Enter the website, or mark N/A if you do not
            have one.
          </span>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={websiteNa} onChange={(event) => setWebsiteNa(event.target.checked)} />
          N/A — website not applicable
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
        <button className="btn btn-primary" type="submit">
          {t("editClientProfile")}
        </button>
      </form>
      {profile ? (
        <p className="mt-4 text-sm">
          <Link href={`/clients/${profile.id}`}>{t("viewClientInfo")}</Link>
        </p>
      ) : null}
    </div>
  );
}
