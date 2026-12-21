"use client";

import { useMemo, useState } from "react";
import { LIVE_REGIONS, marketForRegion } from "@/lib/constants";
import { COUNTRIES, SPECIAL_LOCATIONS, WORK_MODES, timezoneForCountry } from "@/lib/geo";

export function LocationFields({
  defaultCountry = "Australia",
  defaultRegion = "Sydney",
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
  const initialCountry = marketForRegion(defaultRegion)?.country || defaultCountry;
  const presetForDefault = LIVE_REGIONS.some((region) => region === defaultRegion);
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
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="field">
        <span>Country</span>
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
          <optgroup label="Countries and territories">
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.name}>
                {item.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Remote and cross-border">
            {SPECIAL_LOCATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="field">
        <span>City or region</span>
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
            <option value="__custom__">Other city or region</option>
          </select>
        ) : (
          <input
            className="input"
            value={customCity}
            onChange={(event) => setCustomCity(event.target.value)}
            placeholder="City, town, or region"
            required
          />
        )}
      </label>
      {preset === "__custom__" && presetRegions.length > 0 ? (
        <label className="field sm:col-span-2">
          <span>Other city or region</span>
          <input
            className="input"
            value={customCity}
            onChange={(event) => setCustomCity(event.target.value)}
            placeholder="Enter the city or region"
            required
          />
        </label>
      ) : null}
      <input type="hidden" name={regionName} value={submittedRegion} />
      <label className="field">
        <span>Time zone</span>
        <input className="input" name="timezone" value={timezone} readOnly />
      </label>
      <label className="field">
        <span>Work mode</span>
        <select className="input" name="workMode" defaultValue={defaultWorkMode}>
          {WORK_MODES.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
