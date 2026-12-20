import {
  AUSTRALIAN_STATES,
  CANADA_REGIONS,
  HELD_REGIONS,
  NEW_ZEALAND_REGIONS,
  UNITED_KINGDOM_REGIONS,
  UNITED_STATES_REGIONS,
  WORLD_REGIONS,
  isHeldRegion,
  isLivePhase,
  regionsForState,
} from "@/lib/constants";

const GROUPS = [
  ...AUSTRALIAN_STATES.map((state) => ({
    label: `${state.code} · ${state.name}`,
    regions: regionsForState(state.code),
    phase: state.code === "NSW" ? ("nsw" as const) : ("australia" as const),
  })),
  { label: "Wider Australia", regions: ["Wider Australia"], phase: "australia" as const },
  { label: "New Zealand", regions: NEW_ZEALAND_REGIONS, phase: "new_zealand" as const },
  { label: "United Kingdom", regions: UNITED_KINGDOM_REGIONS, phase: "united_kingdom" as const },
  { label: "Canada", regions: CANADA_REGIONS, phase: "canada" as const },
  { label: "United States", regions: UNITED_STATES_REGIONS, phase: "united_states" as const },
  { label: "Global", regions: WORLD_REGIONS, phase: "world" as const },
];

export function RegionOptions({
  includeAll = false,
  allLabel = "Australia, New Zealand, and the United Kingdom",
}: {
  includeAll?: boolean;
  allLabel?: string;
}) {
  return (
    <>
      {includeAll ? <option value="">{allLabel}</option> : null}
      {GROUPS.map((group) => (
        <optgroup key={group.label} label={isLivePhase(group.phase) ? group.label : `${group.label} — held`}>
          {group.regions.map((region) => (
            <option key={region} value={region}>
              {isHeldRegion(region) ? `${region} — held` : region}
            </option>
          ))}
        </optgroup>
      ))}
      {HELD_REGIONS.length === 0
        ? null
        : HELD_REGIONS.filter((region) => !GROUPS.some((group) => group.regions.includes(region))).map((region) => (
            <option key={region} value={region}>
              {isHeldRegion(region) ? `${region} — held` : region}
            </option>
          ))}
    </>
  );
}

export function LaunchRegionOptions() {
  return (
    <>
      {GROUPS.filter((group) => isLivePhase(group.phase)).map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.regions.map((region) => (
            <option key={region} value={region}>
              {isHeldRegion(region) ? `${region} — held` : region}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
