import {
  AU_LAUNCH_REGIONS,
  DEFERRED_REGIONS,
  WIDER_AUSTRALIA_REGIONS,
} from "@/lib/constants";

export function RegionOptions({ includeAll = false, allLabel = "Sydney, Central Coast, Newcastle and wider NSW" }: { includeAll?: boolean; allLabel?: string }) {
  return (
    <>
      {includeAll ? <option value="">{allLabel}</option> : null}
      <optgroup label="NSW launch regions">
        {AU_LAUNCH_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </optgroup>
      <optgroup label="Wider Australia — sample catalogue">
        {WIDER_AUSTRALIA_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </optgroup>
      <optgroup label="Deferred — future phase">
        {DEFERRED_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region} — Deferred — future phase
          </option>
        ))}
      </optgroup>
    </>
  );
}

export function LaunchRegionOptions() {
  return (
    <>
      <optgroup label="NSW launch regions">
        {AU_LAUNCH_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </optgroup>
      <optgroup label="Wider Australia">
        {WIDER_AUSTRALIA_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </optgroup>
    </>
  );
}
