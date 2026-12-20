import {
  AU_LAUNCH_REGIONS,
  CANADA_REGIONS,
  HELD_REGIONS,
  NEW_ZEALAND_REGIONS,
  UNITED_KINGDOM_REGIONS,
  UNITED_STATES_REGIONS,
  WIDER_AUSTRALIA_REGIONS,
  WORLD_REGIONS,
  isLivePhase,
} from "@/lib/constants";

const GROUPS = [
  { label: "NSW launch regions", regions: AU_LAUNCH_REGIONS, phase: "nsw" as const },
  { label: "All of Australia", regions: WIDER_AUSTRALIA_REGIONS, phase: "australia" as const },
  { label: "New Zealand", regions: NEW_ZEALAND_REGIONS, phase: "new_zealand" as const },
  { label: "United Kingdom", regions: UNITED_KINGDOM_REGIONS, phase: "united_kingdom" as const },
  { label: "Canada", regions: CANADA_REGIONS, phase: "canada" as const },
  { label: "United States", regions: UNITED_STATES_REGIONS, phase: "united_states" as const },
  { label: "Rest of the world", regions: WORLD_REGIONS, phase: "world" as const },
];

export function RegionOptions({
  includeAll = false,
  allLabel = "Sydney, Central Coast, Newcastle and wider NSW",
}: {
  includeAll?: boolean;
  allLabel?: string;
}) {
  return (
    <>
      {includeAll ? <option value="">{allLabel}</option> : null}
      {GROUPS.map((group) => (
        <optgroup key={group.phase} label={isLivePhase(group.phase) ? group.label : `${group.label} — held`}>
          {group.regions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </optgroup>
      ))}
      {HELD_REGIONS.length === 0
        ? null
        : HELD_REGIONS.filter((region) => !GROUPS.some((group) => group.regions.includes(region))).map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
    </>
  );
}

export function LaunchRegionOptions() {
  return (
    <>
      {GROUPS.filter((group) => isLivePhase(group.phase)).map((group) => (
        <optgroup key={group.phase} label={group.label}>
          {group.regions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
