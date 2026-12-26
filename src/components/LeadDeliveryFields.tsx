"use client";

import { useI18n } from "@/components/I18nProvider";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { isValidMobilePhone } from "@/lib/phone";

export function LeadDeliveryFields({
  channel,
  onChannelChange,
  email,
  phone,
  onPhoneChange,
  saveDefault,
  onSaveDefaultChange,
  showSaveDefault = false,
  idPrefix = "leadDelivery",
  variant = "lead",
  showPhoneInput = true,
}: {
  channel: LeadDeliveryChannel;
  onChannelChange: (channel: LeadDeliveryChannel) => void;
  email?: string | null;
  phone: string;
  onPhoneChange?: (phone: string) => void;
  saveDefault?: boolean;
  onSaveDefaultChange?: (value: boolean) => void;
  showSaveDefault?: boolean;
  idPrefix?: string;
  variant?: "lead" | "customer";
  showPhoneInput?: boolean;
}) {
  const { t } = useI18n();
  const needsPhone = channel === "sms" || channel === "both";
  const phoneInvalid = needsPhone && phone.trim().length > 0 && !isValidMobilePhone(phone);
  const phonePrompt = variant === "customer" ? t("customerDeliveryPhonePrompt") : t("leadDeliveryPhonePrompt");
  const legend = variant === "customer" ? t("customerDeliveryLegend") : t("leadDeliveryLegend");
  const help = variant === "customer" ? t("customerDeliveryHelp") : t("leadDeliveryHelp");
  const channelLabel = variant === "customer" ? t("customerDeliveryChannel") : t("leadDeliveryChannel");

  return (
    <fieldset className="grid gap-2">
      <legend className="label">{legend}</legend>
      <p className="muted text-sm leading-6">{help}</p>
      <label className="field">
        <span>{channelLabel}</span>
        <select
          className="input"
          name="leadDeliveryChannel"
          value={channel}
          onChange={(event) => onChannelChange(event.target.value as LeadDeliveryChannel)}
        >
          <option value="email">{t("leadDeliveryEmail")}</option>
          <option value="sms">{t("leadDeliverySms")}</option>
          <option value="both">{t("leadDeliveryBoth")}</option>
        </select>
      </label>
      {email && (channel === "email" || channel === "both") ? (
        <p className="muted text-sm">
          {t("formEmail")}: <bdi dir="ltr">{email}</bdi>
        </p>
      ) : null}
      {needsPhone && showPhoneInput ? (
        <label className="field">
          <span>{phonePrompt}</span>
          <input
            className="input"
            id={`${idPrefix}Phone`}
            name="leadDeliveryPhone"
            autoComplete="tel"
            dir="ltr"
            inputMode="tel"
            required
            value={phone}
            onChange={(event) => onPhoneChange?.(event.target.value)}
            placeholder="04xx xxx xxx"
          />
          {phoneInvalid ? <span className="text-sm text-red-700">{t("leadDeliveryPhoneInvalid")}</span> : null}
        </label>
      ) : needsPhone && phoneInvalid ? (
        <p className="text-sm text-red-700">{t("leadDeliveryPhoneInvalid")}</p>
      ) : needsPhone ? (
        <p className="muted text-sm">{phonePrompt}</p>
      ) : null}
      {showSaveDefault ? (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="saveLeadDeliveryDefault"
            checked={Boolean(saveDefault)}
            onChange={(event) => onSaveDefaultChange?.(event.target.checked)}
          />
          {t("leadDeliverySaveDefault")}
        </label>
      ) : null}
    </fieldset>
  );
}
