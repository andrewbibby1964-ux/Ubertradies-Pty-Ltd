"use client";

import { useMemo, useState } from "react";
import { LIVE_REGIONS } from "@/lib/constants";
import { AUSTRALIA_PILOT } from "@/lib/pilot";
import { WORK_MODES, timezoneForCountry } from "@/lib/geo";

const PILOT_COUNTRY = AUSTRALIA_PILOT.country;
const PILOT_REGIONS = [...AUSTRALIA_PILOT.regions];

export function LocationFields({
  defaultCountry = PILOT_COUNTRY,
  defaultRegion = PILOT_REGIONS[0],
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
  const initialRegion = LIVE_REGIONS.some((region) => region === defaultRegion)
    ? defaultRegion
    : PILOT_REGIONS[0];
  const [region, setRegion] = useState(initialRegion);
  const timezone = useMemo(() => timezoneForCountry(PILOT_COUNTRY), []);

  function notify(nextRegion: string) {
    onRegionChange?.(nextRegion, PILOT_COUNTRY);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="field">
        <span>Country</span>
        <input className="input" value={PILOT_COUNTRY} readOnly aria-describedby="pilot-location-note" />
        <input type="hidden" name={countryName} value={PILOT_COUNTRY} />
        <p id="pilot-location-note" className="muted text-xs">
          Australia pilot preview
        </p>
      </label>
      <label className="field">
        <span>City or region</span>
        <select
          className="input"
          name={regionName}
          value={region}
          onChange={(event) => {
            const nextRegion = event.target.value;
            setRegion(nextRegion);
            notify(nextRegion);
          }}
          required
        >
          {PILOT_REGIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <p className="muted text-xs">Sydney, Newcastle and Central Coast only.</p>
      </label>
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
