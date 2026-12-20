import { LIVE_MARKETPLACE_NOTICE, SAMPLE_DATA_NOTICE } from "@/lib/entity";

export function PrelaunchBanner() {
  return (
    <div className="border-b border-[#cfe3d6] bg-[#eef7f1]">
      <div className="shell py-2 text-sm leading-5 text-[#1b5e45] md:py-3 md:leading-6">
        <p className="font-semibold">Live marketplace</p>
        <p>{LIVE_MARKETPLACE_NOTICE}</p>
        <p className="mt-1 hidden sm:block">{SAMPLE_DATA_NOTICE}</p>
        <p className="mt-1">
          Live now: Australia, New Zealand, and the United Kingdom. Australia covers NSW, VIC, QLD, WA, SA, TAS, ACT,
          and NT. New Zealand covers Auckland, Wellington, Christchurch, Hamilton, Tauranga, Queenstown, and Dunedin.
          The United Kingdom covers London, Manchester, Birmingham, Edinburgh, Glasgow, Cardiff, and Belfast. Next:
          Global.
        </p>
      </div>
    </div>
  );
}
