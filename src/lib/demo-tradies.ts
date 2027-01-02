import type { TradieCard } from "./types";

export type DemoTradie = TradieCard & {
  demo_id: string;
};

function demoTradie(
  index: number,
  businessName: string,
  bio: string,
  trade: string,
  suburb: string,
  region: string,
  rateMin: number,
  rateMax: number,
): DemoTradie {
  const id = `demo-tradie-${String(index).padStart(2, "0")}`;
  return {
    id,
    demo_id: id,
    user_id: `demo-tradie-user-${String(index).padStart(2, "0")}`,
    business_name: `Demo — ${businessName}`,
    bio: `Demo listing only. ${bio} This is not a live public provider.`,
    hourly_rate_min: String(rateMin),
    hourly_rate_max: String(rateMax),
    callout_fee: "80",
    verification_status: "Documents Submitted",
    availability: "available",
    rating_avg: "4.70",
    review_count: 8,
    is_sample: true,
    listing_status: "hidden",
    trades: [trade],
    regions: [region],
    suburbs: [suburb],
    country: "Australia",
    languages: ["English"],
    work_modes: ["onsite"],
    advertised: false,
    cover_photo_id: null,
    website_url: null,
  };
}

export const DEMO_TRADIES: DemoTradie[] = [
  demoTradie(1, "Harbour Spark Electrical", "Switchboards, EV chargers, smoke alarms and fault finding.", "electrical", "Surry Hills", "Sydney", 110, 145),
  demoTradie(2, "Coastline Plumbing Co", "Hot water, blocked drains, bathroom renovations and leak detection.", "plumbing", "Terrigal", "Central Coast", 100, 140),
  demoTradie(3, "Hunter Valley Carpentry", "Decks, pergolas, door hanging and renovation carpentry.", "carpentry", "Hamilton", "Newcastle", 85, 120),
  demoTradie(4, "Blue Ridge Landscapes & Pools", "Retaining walls, pool surrounds and outdoor rooms.", "landscaping-pools", "Penrith", "Sydney", 90, 135),
  demoTradie(5, "Northern Beaches Roofing", "Roof restoration and leak repair.", "roofing", "Dee Why", "Sydney", 95, 140),
  demoTradie(6, "Parramatta Paint & Finish", "Interior and exterior painting.", "painting", "Parramatta", "Sydney", 70, 95),
  demoTradie(7, "Illawarra Climate HVAC", "HVAC installation and servicing.", "hvac", "Wollongong", "Wider NSW", 105, 150),
  demoTradie(8, "Coast Solar & Energy", "Solar and battery installation.", "solar", "Wyong", "Central Coast", 115, 155),
  demoTradie(9, "Newcastle Civil & Earthworks", "Excavation, drainage and driveway preparation.", "civil", "Mayfield", "Newcastle", 120, 170),
  demoTradie(10, "Inner West Building Co", "Kitchens, bathrooms and small extensions.", "building", "Marrickville", "Sydney", 100, 160),
  demoTradie(11, "Gosford Pools & Stone", "Pool renovation and stone landscaping.", "landscaping-pools", "Gosford", "Central Coast", 95, 140),
  demoTradie(12, "Lake Macquarie Electrical", "Homes and small commercial electrical work.", "electrical", "Charlestown", "Newcastle", 90, 125),
  demoTradie(13, "Demo Electrical Co", "Residential electrical, switchboard upgrades and lighting.", "electrical", "Parramatta", "Sydney", 95, 130),
  demoTradie(14, "Brunswick Street Plumbing", "Wider Australia plumbing listing.", "plumbing", "Brunswick", "Melbourne", 100, 135),
  demoTradie(15, "West End Carpentry", "Brisbane carpentry listing.", "carpentry", "West End", "Brisbane", 80, 115),
];

export function isDemoTradieId(id: string): boolean {
  return /^demo-tradie-\d{2}$/.test(id);
}

export function getDemoTradie(id: string): DemoTradie | null {
  return DEMO_TRADIES.find((tradie) => tradie.id === id) ?? null;
}

export function mergeDemoTradies(seeded: TradieCard[], generated: DemoTradie[] = DEMO_TRADIES): TradieCard[] {
  const seen = new Set(seeded.map((tradie) => tradie.business_name.replace(/^Sample — /, "").replace(/^Demo — /, "")));
  const extras = generated.filter((tradie) => {
    const name = tradie.business_name.replace(/^Demo — /, "");
    return !seen.has(name);
  });
  return [...seeded, ...extras].sort((left, right) => {
    const order = ["Sydney", "Central Coast", "Newcastle", "Wider NSW"];
    const leftRank = order.indexOf(left.regions[0] ?? "");
    const rightRank = order.indexOf(right.regions[0] ?? "");
    return (leftRank === -1 ? 99 : leftRank) - (rightRank === -1 ? 99 : rightRank);
  });
}
