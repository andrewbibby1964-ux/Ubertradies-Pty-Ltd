import { LIVE_MARKETPLACE_NOTICE, SAMPLE_DATA_NOTICE } from "@/lib/entity";

export function PrelaunchBanner() {
  return (
    <div className="border-b border-[#cfe3d6] bg-[#eef7f1]">
      <div className="shell py-2 text-sm leading-5 text-[#1b5e45] md:py-3 md:leading-6">
        <p className="font-semibold">Live marketplace</p>
        <p>{LIVE_MARKETPLACE_NOTICE}</p>
        <p className="mt-1 hidden sm:block">{SAMPLE_DATA_NOTICE}</p>
        <p className="mt-1">
          Primary service area: Sydney, Central Coast, and Newcastle, NSW. Cross-border pathways: Deferred — future
          phase.
        </p>
      </div>
    </div>
  );
}
