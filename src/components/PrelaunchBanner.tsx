import { PRELAUNCH_HOLD, SAMPLE_DATA_NOTICE } from "@/lib/entity";

export function PrelaunchBanner() {
  return (
    <div className="border-b border-[#efd3a8] bg-[#fff6e8]">
      <div className="shell py-2 text-sm leading-5 text-[#6d4a16] md:py-3 md:leading-6">
        <p className="font-semibold">Private trading</p>
        <p>{PRELAUNCH_HOLD}</p>
        <p className="mt-1 hidden sm:block">{SAMPLE_DATA_NOTICE}</p>
        <p className="mt-1">
          Primary launch area: Sydney, Central Coast, and Newcastle, NSW. Global catalogue: private/team testing. Public
          cross-border launch stays held.
        </p>
      </div>
    </div>
  );
}
