"use client";

import { useMemo, useState } from "react";
import { LIVE_REGIONS, marketForRegion } from "@/lib/constants";
import { COUNTRIES, SPECIAL_LOCATIONS, WORK_MODES, timezoneForCountry } from "@/lib/geo";
import { useI18n } from "./I18nProvider";

export function LocationFields({
  defaultCountry = "Australia",
  defaultRegion = "Sydney",
  defaultWorkMode = "onsite",
  regionName = "region",
  countryName = "country",
  onRegionChange,
  compact = false,
}: {
  defaultCountry?: string;
  defaultRegion?: string;
  defaultWorkMode?: string;
  regionName?: string;
  countryName?: string;
  onRegionChange?: (region: string, country: string) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const initialCountry = marketForRegion(defaultRegion)?.country || defaultCountry;
  const presetForDefault = LIVE_REGIONS.includes(defaultRegion);
  const [country, setCountry] = useState(initialCountry);
  const [preset, setPreset] = useState(presetForDefault ? defaultRegion : "__custom__");
  const [customCity, setCustomCity] = useState(presetForDefault ? "" : defaultRegion);
  const timezone = useMemo(() => timezoneForCountry(country), [country]);
  const presetRegions = LIVE_REGIONS.filter((item) => marketForRegion(item)?.country === country);
  const submittedRegion = preset === "__custom__" || presetRegions.length === 0 ? customCity || country : preset;

  function notify(nextRegion: string, nextCountry: string) {
    onRegionChange?.(nextRegion, nextCountry);
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
      <label className="field">
        <span>{t("country")}</span>
        <select
          className="input"
          name={countryName}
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
              setPreset("__custom__");
              setCustomCity("");
              notify(next, next);
            }
          }}
        >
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
            value={preset}
            onChange={(event) => {
              const next = event.target.value;
              setPreset(next);
              notify(next === "__custom__" ? customCity || country : next, country);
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
            onChange={(event) => setCustomCity(event.target.value)}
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
            onChange={(event) => setCustomCity(event.target.value)}
            placeholder={t("enterCity")}
            required
          />
        </label>
      ) : null}
      <input type="hidden" name={regionName} value={submittedRegion} />
      {compact ? (
        <>
          <input type="hidden" name="timezone" value={timezone} />
          <input type="hidden" name="workMode" value={defaultWorkMode} />
        </>
      ) : (
        <>
          <label className="field">
            <span>{t("timezone")}</span>
            <input className="input" name="timezone" value={timezone} readOnly />
          </label>
          <label className="field">
            <span>{t("workMode")}</span>
            <select className="input" name="workMode" defaultValue={defaultWorkMode}>
              {WORK_MODES.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
    </div>
  );
}
