"use client";

import { useEffect, useMemo, useState } from "react";
import { LIVE_REGIONS, marketForRegion } from "@/lib/constants";
import {
  COUNTRIES,
  SPECIAL_LOCATIONS,
  WORK_MODES,
  cityFromTimeZone,
  isSpecialLocation,
  locationFromTimeZone,
  timezoneForCountry,
} from "@/lib/geo";
import { useI18n } from "./I18nProvider";
import type { MessageKey } from "@/lib/i18n/dictionaries";

const WORK_MODE_KEYS: Record<string, MessageKey> = {
  onsite: "onsite",
  remote: "remote",
  hybrid: "hybrid",
  cross_border: "crossBorder",
  international: "international",
};

export function LocationFields({
  defaultCountry,
  defaultRegion,
  defaultWorkMode = "onsite",
  regionName = "region",
  countryName = "country",
  onRegionChange,
}: {
  defaultCountry?: string;
  defaultRegion?: string;
  defaultWorkMode?: string;
  regionName?: string;
  countryName?: string;
  onRegionChange?: (region: string, country: string) => void;
}) {
  const { t } = useI18n();
  const hasExplicitDefault = Boolean(defaultCountry || defaultRegion);
  const initialCountry = defaultRegion
    ? marketForRegion(defaultRegion)?.country || defaultCountry || ""
    : defaultCountry || "";
  const presetForDefault = Boolean(defaultRegion && LIVE_REGIONS.includes(defaultRegion));
  const [country, setCountry] = useState(initialCountry);
  const [preset, setPreset] = useState(presetForDefault ? defaultRegion! : defaultRegion ? "__custom__" : "");
  const [customCity, setCustomCity] = useState(presetForDefault ? "" : defaultRegion || "");
  const timezone = useMemo(() => timezoneForCountry(country), [country]);
  const presetRegions = LIVE_REGIONS.filter((item) => marketForRegion(item)?.country === country);
  const submittedRegion =
    !country
      ? ""
      : preset === "__custom__" || presetRegions.length === 0
        ? customCity
        : preset || presetRegions[0] || country;

  function notify(nextRegion: string, nextCountry: string) {
    onRegionChange?.(nextRegion, nextCountry);
  }

  useEffect(() => {
    if (hasExplicitDefault) return;
    const detected = locationFromTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (!detected) return;
    const presets = LIVE_REGIONS.filter((item) => marketForRegion(item)?.country === detected.country);
    setCountry(detected.country);
    if (presets.includes(detected.city)) {
      setPreset(detected.city);
      setCustomCity("");
      onRegionChange?.(detected.city, detected.country);
      return;
    }
    setPreset("__custom__");
    setCustomCity(detected.city);
    onRegionChange?.(detected.city, detected.country);
  }, [hasExplicitDefault, onRegionChange]);

  return (
    <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
      {!hasExplicitDefault ? (
        <p className="muted text-sm leading-6 sm:col-span-2">{t("visitorLocationHelp")}</p>
      ) : null}
      <label className="field">
        <span>{t("country")}</span>
        <select
          className="input"
          name={countryName}
          required
          value={country}
          onChange={(event) => {
            const next = event.target.value;
            setCountry(next);
            const firstPreset = LIVE_REGIONS.find((item) => marketForRegion(item)?.country === next);
            if (firstPreset) {
              setPreset(firstPreset);
              setCustomCity("");
              notify(firstPreset, next);
            } else {
              const suggestedCity = isSpecialLocation(next) ? next : cityFromTimeZone(timezoneForCountry(next));
              setPreset("__custom__");
              setCustomCity(suggestedCity);
              notify(suggestedCity, next);
            }
          }}
        >
          <option value="">{t("chooseCountry")}</option>
          <optgroup label={t("countriesTerritories")}>
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.name}>
                {item.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={t("remoteCrossBorder")}>
            {SPECIAL_LOCATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="field">
        <span>{t("city")}</span>
        {presetRegions.length > 0 ? (
          <select
            className="input"
            value={preset || presetRegions[0]}
            onChange={(event) => {
              const next = event.target.value;
              setPreset(next);
              notify(next === "__custom__" ? customCity : next, country);
            }}
          >
            {presetRegions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="__custom__">{t("otherCity")}</option>
          </select>
        ) : (
          <input
            className="input"
            value={customCity}
            onChange={(event) => {
              const next = event.target.value;
              setCustomCity(next);
              notify(next, country);
            }}
            placeholder={t("cityPlaceholder")}
            required
          />
        )}
      </label>
      {preset === "__custom__" && presetRegions.length > 0 ? (
        <label className="field sm:col-span-2">
          <span>{t("otherCity")}</span>
          <input
            className="input"
            value={customCity}
            onChange={(event) => {
              const next = event.target.value;
              setCustomCity(next);
              notify(next, country);
            }}
            placeholder={t("enterCity")}
            required
          />
        </label>
      ) : null}
      <input type="hidden" name={regionName} value={submittedRegion} />
      <label className="field">
        <span>{t("timezone")}</span>
        <input className="input" name="timezone" value={timezone} readOnly />
      </label>
      <label className="field">
        <span>{t("workMode")}</span>
        <select className="input" name="workMode" defaultValue={defaultWorkMode}>
          {WORK_MODES.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {t(WORK_MODE_KEYS[mode.value] ?? "workMode")}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
