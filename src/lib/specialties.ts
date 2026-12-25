import { TRADES, isTradeSlug, tradeName, type TradeSlug } from "./constants";
import { OPERATOR } from "./entity";
import {
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
  truncateDescription,
} from "./seo";
import { SEO_TRADE_SLUGS, seoTradeLanding, seoTradePath } from "./seo-landings";

export const SPECIALTY_SECTOR_IDS = [
  "trades",
  "medical",
  "disability",
  "professions",
  "training",
  "labour",
] as const;

export type SpecialtySector = (typeof SPECIALTY_SECTOR_IDS)[number];
export type SpecialtySectorFilter = SpecialtySector | "all";

export type Specialty = {
  slug: string;
  name: string;
  parentCategory: TradeSlug;
  description: string;
  keywords: readonly string[];
  jobExamples: readonly string[];
  licenceReminder: boolean;
  sector: SpecialtySector;
};

const PARENT_SECTOR: Record<TradeSlug, SpecialtySector> = {
  electrical: "trades",
  plumbing: "trades",
  carpentry: "trades",
  "landscaping-pools": "trades",
  building: "trades",
  roofing: "trades",
  painting: "trades",
  hvac: "trades",
  solar: "trades",
  civil: "trades",
  mechanics: "trades",
  welding: "trades",
  "general-labour": "labour",
  apprentices: "labour",
  "nurse-education": "training",
  "trade-education": "training",
  teaching: "training",
  "english-teaching": "training",
  tutoring: "training",
  "workplace-training": "training",
  "other-training": "training",
  nursing: "medical",
  medicine: "medical",
  "allied-health": "medical",
  "care-support": "disability",
  "ndis-support": "disability",
  "ndis-coordination": "disability",
  "ndis-plan-management": "disability",
  "ndis-allied-health": "disability",
  engineering: "professions",
  "architecture-design": "professions",
  surveying: "professions",
  "legal-services": "professions",
  accounting: "professions",
  consulting: "professions",
  "it-technology": "professions",
  "creative-media": "professions",
  "insurance-broking": "professions",
  insurer: "professions",
  "money-broking": "professions",
  lending: "professions",
  "financial-services": "professions",
  cleaning: "labour",
  hospitality: "labour",
  "transport-logistics": "labour",
  "other-skill": "labour",
  "other-business": "labour",
};

const SECTOR_OVERRIDES: Record<string, SpecialtySector> = {
  "nurse-educator": "medical",
  "doctor-gp": "medical",
  "registered-nurse": "medical",
  "enrolled-nurse": "medical",
  "allied-health-physio": "medical",
};

export function sectorForParent(parentCategory: TradeSlug): SpecialtySector {
  return PARENT_SECTOR[parentCategory];
}

export function defineSpecialty(
  slug: string,
  name: string,
  parentCategory: TradeSlug,
  description: string,
  keywords: readonly string[],
  jobExamples: readonly string[],
  licenceReminder: boolean,
  sector?: SpecialtySector,
): Specialty {
  return {
    slug,
    name,
    parentCategory,
    description,
    keywords,
    jobExamples,
    licenceReminder,
    sector: sector ?? SECTOR_OVERRIDES[slug] ?? sectorForParent(parentCategory),
  };
}

function specialty(
  slug: string,
  name: string,
  parentCategory: TradeSlug,
  description: string,
  keywords: readonly string[],
  jobExamples: readonly string[],
  licenceReminder: boolean,
  sector?: SpecialtySector,
): Specialty {
  return defineSpecialty(slug, name, parentCategory, description, keywords, jobExamples, licenceReminder, sector);
}

export const CORE_SPECIALTIES: readonly Specialty[] = [
  specialty("air-conditioning", "Air Conditioning", "hvac", "Split systems, ducted air, servicing, and replacement for homes and workplaces.", ["air con", "split system", "ducted", "hvac", "refrigeration"], ["Install a split system", "Service ducted air conditioning", "Replace an outdoor unit"], true),
  specialty("alarm-security-systems", "Alarm & Security Systems", "electrical", "Intruder alarms, CCTV, access control, and monitored security for homes and businesses.", ["alarm", "cctv", "security", "access control", "cameras"], ["Install a home alarm", "Fit CCTV cameras", "Upgrade access control"], true),
  specialty("antenna-tv-services", "Antenna & TV Services", "electrical", "TV antennas, satellite dishes, wall mounts, and reception fault finding.", ["antenna", "tv", "satellite", "reception", "wall mount"], ["Install a TV antenna", "Fix poor reception", "Mount a television"], true),
  specialty("appliance-installation", "Appliance Installation", "other-skill", "Install ovens, dishwashers, cooktops, and other household or commercial appliances.", ["appliance", "oven", "dishwasher", "cooktop", "install"], ["Install a dishwasher", "Connect a new oven", "Fit a rangehood"], false),
  specialty("appliance-repair", "Appliance Repair", "other-skill", "Diagnose and repair household and commercial appliances.", ["appliance repair", "washing machine", "fridge", "dryer", "oven repair"], ["Repair a washing machine", "Fix a fridge", "Service a dryer"], false),
  specialty("arborist-tree-lopping", "Arborist & Tree Lopping", "landscaping-pools", "Tree pruning, lopping, removal, and arborist assessments.", ["arborist", "tree lopping", "tree removal", "pruning", "stump"], ["Remove a hazardous tree", "Prune street-facing trees", "Arborist report"], true),
  specialty("architecture", "Architecture", "architecture-design", "Architectural design, documentation, and residential or commercial concept work.", ["architect", "architecture", "plans", "design"], ["Concept design for a renovation", "Architectural drawings", "DA documentation"], true),
  specialty("asbestos-removal", "Asbestos Removal", "building", "Licensed asbestos identification support and lawful asbestos removal.", ["asbestos", "removal", "hazmat", "friable"], ["Remove bonded asbestos sheeting", "Asbestos clearance", "Garage asbestos removal"], true),
  specialty("awnings-shade-sails", "Awnings & Shade Sails", "building", "Awnings, shade sails, and outdoor sun protection structures.", ["awning", "shade sail", "sun shade"], ["Install a shade sail", "Replace a retractable awning", "Repair shade cloth"], false),
  specialty("balustrading", "Balustrading", "building", "Timber, metal, and wire balustrades for stairs, decks, and balconies.", ["balustrade", "handrail", "stair rail"], ["Replace a deck balustrade", "Install stair handrails", "Repair balcony rails"], false),
  specialty("bathroom-renovations", "Bathroom Renovations", "building", "Full or partial bathroom renovations, including layout changes and fit-off coordination.", ["bathroom", "renovation", "ensuite", "wet area"], ["Renovate a family bathroom", "Update an ensuite", "Retile and refit a bathroom"], true),
  specialty("bath-basin-resurfacing", "Bath & Basin Resurfacing", "other-skill", "Resurface baths, basins, and laundry tubs without full replacement.", ["resurfacing", "bath", "basin", "reglaze"], ["Resurface a stained bath", "Reglaze a basin", "Repair a laundry tub"], false),
  specialty("blinds-curtains", "Blinds & Curtains", "other-skill", "Supply and advice for blinds, curtains, and window furnishings.", ["blinds", "curtains", "shutters", "window furnishings"], ["Measure for roller blinds", "Supply blockout curtains", "Replace damaged blinds"], false),
  specialty("bricklaying-blocklaying", "Bricklaying & Blocklaying", "building", "Brick and block walls, repairs, and structural masonry.", ["bricklayer", "blocklayer", "masonry", "brick wall"], ["Build a brick fence", "Repair cracked brickwork", "Lay besser blocks"], true),
  specialty("builder", "Builder", "building", "Licensed building work for renovations, extensions, and construction projects.", ["builder", "construction", "renovation", "contractor"], ["Manage a home renovation", "Build an extension", "Coordinate trades on site"], true),
  specialty("building-certifier", "Building Certifier", "surveying", "Building certification, inspections, and occupancy documentation.", ["certifier", "building certifier", "occupancy", "cdc"], ["Certify a renovation", "Final inspection", "Issue occupancy paperwork"], true),
  specialty("building-consultant", "Building Consultant", "consulting", "Independent building advice, defect reports, and pre-purchase guidance.", ["building consultant", "defect report", "prepurchase"], ["Pre-purchase building consult", "Defect inspection report", "Renovation advice"], false),
  specialty("building-designer", "Building Designer", "architecture-design", "Building design, drafting coordination, and residential design documentation.", ["building designer", "home design", "plans"], ["Design a granny flat", "Prepare renovation plans", "Facade redesign"], true),
  specialty("building-pest-inspections", "Building & Pest Inspections", "building", "Pre-purchase and periodic building and pest inspection reports.", ["building inspection", "pest inspection", "prepurchase"], ["Pre-purchase inspection", "Timber pest inspection", "Handover inspection"], true),
  specialty("building-surveyor", "Building Surveyor", "surveying", "Building surveying, compliance checks, and statutory inspections.", ["building surveyor", "survey", "compliance"], ["Building survey", "Compliance inspection", "Survey report"], true),
  specialty("cabinetmaker-joinery", "Cabinetmaker & Joinery", "carpentry", "Custom cabinets, kitchens, vanities, and architectural joinery.", ["cabinetmaker", "joinery", "kitchen cabinets", "vanity"], ["Build a kitchen", "Custom wardrobe joinery", "Replace a vanity"], false),
  specialty("carpenter", "Carpenter", "carpentry", "Carpentry for decks, framing, doors, repairs, and custom timber work.", ["carpenter", "carpentry", "timber", "framing"], ["Repair a timber deck", "Hang doors", "Fix framing"], true),
  specialty("carpet-cleaning", "Carpet Cleaning", "cleaning", "Steam and dry carpet cleaning for homes, offices, and rentals.", ["carpet cleaning", "steam clean", "upholstery clean"], ["End-of-lease carpet clean", "Remove carpet stains", "Office carpet clean"], false),
  specialty("carpet-laying-repair", "Carpet Laying & Repair", "other-skill", "Carpet supply coordination, laying, stretching, and repairs.", ["carpet laying", "carpet repair", "stretch carpet"], ["Lay new carpet", "Restretch loose carpet", "Patch a damaged area"], false),
  specialty("carports-patios", "Carports & Patios", "building", "Carports, patios, and attached outdoor roof structures.", ["carport", "patio", "outdoor roof"], ["Build a carport", "Replace a patio roof", "Extend a patio"], true),
  specialty("chimney-sweeping", "Chimney Sweeping", "other-skill", "Chimney sweeping, flue cleaning, and fireplace safety checks.", ["chimney", "flue", "fireplace", "sweep"], ["Sweep a chimney", "Clean a flue", "Inspect a fireplace"], false),
  specialty("cladding", "Cladding", "building", "External cladding installation, repairs, and replacement.", ["cladding", "weatherboard", "fc sheet", "facade"], ["Replace damaged cladding", "Install new facade cladding", "Repair weatherboards"], true),
  specialty("commercial-cleaning", "Commercial Cleaning", "cleaning", "Office, retail, and commercial site cleaning.", ["commercial cleaning", "office clean", "strata clean"], ["Nightly office clean", "Retail floor clean", "Strata common-area clean"], false),
  specialty("concrete-kerbing", "Concrete Kerbing", "civil", "Concrete kerbing for gardens, driveways, and landscape edges.", ["kerbing", "concrete kerb", "garden edge"], ["Install garden kerbing", "Replace driveway kerb", "Landscape edge kerbing"], false),
  specialty("concrete-resurfacing", "Concrete Resurfacing", "civil", "Resurface tired concrete driveways, paths, and slabs.", ["resurfacing", "concrete overlay", "driveway reseal"], ["Resurface a driveway", "Overlay a patio slab", "Repair spalled concrete"], false),
  specialty("concreter", "Concreter", "civil", "Concrete slabs, paths, driveways, and site concrete works.", ["concreter", "concrete", "slab", "formwork"], ["Pour a shed slab", "Replace a concrete path", "Form and pour footings"], true),
  specialty("curtain-blind-installation", "Curtain & Blind Installation", "other-skill", "Install curtains, blinds, tracks, and shutters.", ["curtain install", "blind install", "tracks"], ["Hang curtains", "Install roller blinds", "Fit plantation shutters"], false),
  specialty("custom-furniture", "Custom Furniture", "carpentry", "Made-to-measure furniture, tables, and built-in pieces.", ["custom furniture", "handmade", "timber furniture"], ["Build a dining table", "Custom study desk", "Made-to-measure bench"], false),
  specialty("damp-proofing", "Damp Proofing", "building", "Damp diagnosis, rising damp treatment, and moisture barriers.", ["damp", "rising damp", "moisture", "waterproof"], ["Treat rising damp", "Damp-proof a wall", "Moisture investigation"], true),
  specialty("decking", "Decking", "carpentry", "Timber and composite decks, repairs, and replacements.", ["deck", "decking", "composite deck"], ["Build a new deck", "Replace decking boards", "Repair a verandah deck"], true),
  specialty("demolition", "Demolition", "building", "Soft-strip and structural demolition for renovations and site clearing.", ["demolition", "strip out", "knock down"], ["Strip out a kitchen", "Demolish a shed", "Internal wall removal"], true),
  specialty("door-installation-repairs", "Door Installation & Repairs", "carpentry", "Hang, repair, and replace internal and external doors.", ["door", "door install", "door repair", "locks"], ["Hang a new door", "Repair a sticking door", "Replace a front door"], false),
  specialty("drafting", "Drafting", "architecture-design", "Building drafting, as-built plans, and documentation.", ["drafting", "draftsperson", "plans", "cad"], ["Prepare as-built plans", "Draft renovation drawings", "Update council plans"], false),
  specialty("drainage", "Drainage", "plumbing", "Stormwater, sewer, and site drainage repairs and upgrades.", ["drainage", "stormwater", "blocked drain", "sewer"], ["Clear a blocked drain", "Replace stormwater pipe", "Fix yard drainage"], true),
  specialty("driveway-construction", "Driveway Construction", "civil", "New driveways in concrete, asphalt, pavers, or exposed aggregate.", ["driveway", "crossover", "exposed aggregate"], ["Pour a concrete driveway", "Replace a cracked driveway", "Widen a driveway"], true),
  specialty("electrician", "Electrician", "electrical", "Electrical installation, fault finding, switchboards, and lighting.", ["electrician", "electrical", "switchboard", "power"], ["Upgrade a switchboard", "Install extra power points", "Find an electrical fault"], true),
  specialty("end-of-lease-cleaning", "End-of-Lease Cleaning", "cleaning", "Bond and vacate cleaning for tenants, agents, and landlords.", ["end of lease", "bond clean", "vacate clean"], ["Bond clean a unit", "Vacate clean a house", "Oven and window add-on"], false),
  specialty("equipment-plant-hire", "Equipment & Plant Hire", "other-business", "Hire of tools, plant, and site equipment for lawful work.", ["plant hire", "equipment hire", "excavator hire", "tool hire"], ["Hire a mini excavator", "Hire scaffolding", "Hire a plate compactor"], false),
  specialty("ev-charger-installation", "EV Charger Installation", "electrical", "Home and workplace electric vehicle charger installation.", ["ev charger", "electric vehicle", "wallbox", "charging"], ["Install a home EV charger", "Workplace charger install", "Upgrade supply for charging"], true),
  specialty("excavation-earthmoving", "Excavation & Earthmoving", "civil", "Site cuts, trenching, levelling, and earthmoving.", ["excavation", "earthmoving", "bobcat", "trenching"], ["Cut a house site", "Trench for services", "Level a yard"], true),
  specialty("extensions-additions", "Extensions & Additions", "building", "Home extensions, second-storey additions, and extra living space.", ["extension", "addition", "second storey"], ["Build a rear extension", "Add a bedroom", "Second-storey addition"], true),
  specialty("fencing-gates", "Fencing & Gates", "landscaping-pools", "Timber, metal, Colorbond, and gate installation or repairs.", ["fencing", "gates", "colorbond", "paling fence"], ["Replace a paling fence", "Install a driveway gate", "Repair storm-damaged fencing"], false),
  specialty("floor-coatings-epoxy", "Floor Coatings & Epoxy", "other-skill", "Epoxy, polyurethane, and decorative floor coatings.", ["epoxy", "floor coating", "garage floor"], ["Coat a garage floor", "Epoxy a workshop", "Reseal a commercial floor"], false),
  specialty("floor-sanding-polishing", "Floor Sanding & Polishing", "other-skill", "Sand, polish, and refinish timber floors.", ["floor sanding", "polishing", "timber floor"], ["Sand and polish floorboards", "Reseal a timber floor", "Repair cupped boards"], false),
  specialty("flyscreens-security-screens", "Flyscreens & Security Screens", "other-skill", "Flyscreens, security screens, and door screens.", ["flyscreen", "security screen", "screen door"], ["Replace flyscreens", "Install security doors", "Repair a screen door"], false),
  specialty("formwork", "Formwork", "civil", "Formwork for slabs, walls, stairs, and structural concrete.", ["formwork", "formwork carpenter", "boxing"], ["Form a house slab", "Stair formwork", "Wall formwork"], true),
  specialty("frames-trusses", "Frames & Trusses", "carpentry", "Wall frames, roof trusses, and structural timber framing.", ["frames", "trusses", "framing", "roof frame"], ["Supply and stand wall frames", "Install roof trusses", "Repair damaged framing"], true),
  specialty("furniture-removal-removals", "Furniture Removal & Removals", "transport-logistics", "Home, office, and interstate furniture removals.", ["removals", "removalist", "moving", "furniture removal"], ["Move a household", "Office relocation", "Single-item furniture move"], false),
  specialty("garage-doors", "Garage Doors", "other-skill", "Garage door installation, motors, and repairs.", ["garage door", "roller door", "door motor"], ["Replace a garage door", "Repair a roller door", "Install a door motor"], false),
  specialty("garages-sheds", "Garages & Sheds", "building", "Garages, sheds, and outbuildings.", ["garage", "shed", "outbuilding"], ["Build a garden shed", "Construct a garage", "Replace a farm shed"], true),
  specialty("garden-designer", "Garden Designer", "landscaping-pools", "Garden design, planting plans, and outdoor layout.", ["garden designer", "garden design", "planting plan"], ["Design a courtyard garden", "Planting plan", "Front yard redesign"], false),
  specialty("gardener", "Gardener & Lawn Mowing", "landscaping-pools", "Lawn mowing, garden maintenance, and regular outdoor care.", ["gardener", "lawn mowing", "garden maintenance"], ["Regular lawn mowing", "Garden tidy", "Hedge trim"], false),
  specialty("gas-fitter", "Gas Fitter", "plumbing", "Gas fitting, appliance connections, and gas leak repairs.", ["gas fitter", "gas fitting", "lpg", "gas leak"], ["Connect a gas cooktop", "Repair a gas leak", "Install a gas heater"], true),
  specialty("glass-glazing", "Glass & Glazing", "other-skill", "Glass replacement, glazing, and window glass repairs.", ["glazier", "glass", "glazing", "broken window"], ["Replace broken glass", "Reglaze a window", "Shopfront glass repair"], true),
  specialty("glass-balustrades", "Glass Balustrades", "other-skill", "Frameless and semi-frameless glass balustrades.", ["glass balustrade", "frameless glass", "pool glass"], ["Install glass pool fence", "Balcony glass balustrade", "Replace cracked glass panel"], true),
  specialty("granny-flats", "Granny Flats", "building", "Granny flat design coordination, construction, and secondary dwellings.", ["granny flat", "secondary dwelling", "studio"], ["Build a granny flat", "Convert a studio", "Secondary dwelling approval support"], true),
  specialty("gutter-cleaning", "Gutter Cleaning", "cleaning", "Gutter and downpipe clearing for homes and strata.", ["gutter cleaning", "downpipe", "leaves"], ["Clean gutters", "Clear downpipes", "Strata gutter clean"], false),
  specialty("gutter-guard-protection", "Gutter Guard & Protection", "roofing", "Gutter guard, leaf protection, and mesh systems.", ["gutter guard", "leaf guard", "gutter mesh"], ["Install gutter guard", "Replace damaged mesh", "Bushfire gutter protection"], false),
  specialty("guttering-downpipes", "Guttering & Downpipes", "roofing", "Gutter and downpipe replacement, repairs, and upgrades.", ["guttering", "downpipes", "fascia"], ["Replace rusted gutters", "Repair a downpipe", "Upgrade fascia and gutter"], true),
  specialty("handyman", "Handyman", "other-skill", "General maintenance, small repairs, and odd jobs around a property.", ["handyman", "odd jobs", "maintenance", "repairs"], ["Hang shelves", "Patch and paint a wall", "Fix a leaking tap washer"], false),
  specialty("heating-systems", "Heating Systems", "hvac", "Gas, electric, hydronic, and reverse-cycle heating.", ["heating", "heater", "hydronic", "gas heater"], ["Service a heater", "Install reverse-cycle heating", "Repair hydronic heating"], true),
  specialty("home-automation-smart-home", "Home Automation & Smart Home", "electrical", "Smart lighting, automation hubs, and connected home devices.", ["smart home", "home automation", "smart lighting"], ["Install smart lighting", "Set up a home hub", "Automate blinds and climate"], true),
  specialty("hot-water-systems", "Hot Water Systems", "plumbing", "Hot water unit repair, replacement, and upgrades.", ["hot water", "hws", "heat pump", "gas hot water"], ["Replace a hot water unit", "Repair a leaking HWS", "Install a heat-pump system"], true),
  specialty("insulation", "Insulation", "building", "Ceiling, wall, and underfloor insulation.", ["insulation", "batts", "ceiling insulation"], ["Install ceiling batts", "Upgrade wall insulation", "Remove old insulation"], false),
  specialty("interior-design-decorating", "Interior Design & Decorating", "architecture-design", "Interior design, colour schemes, and decorating advice.", ["interior design", "decorator", "interiors"], ["Interior colour consult", "Room redesign", "Furnishing plan"], false),
  specialty("irrigation-reticulation", "Irrigation & Reticulation", "landscaping-pools", "Garden irrigation, reticulation, and watering systems.", ["irrigation", "reticulation", "sprinklers"], ["Install garden reticulation", "Repair sprinklers", "Automate watering"], false),
  specialty("kitchen-renovations", "Kitchen Renovations", "building", "Kitchen renovations, layout changes, and fit-off coordination.", ["kitchen", "renovation", "cabinetry"], ["Renovate a kitchen", "Replace kitchen layout", "Update a kitchenette"], true),
  specialty("landscape-architecture", "Landscape Architecture", "architecture-design", "Landscape architecture, outdoor planning, and documentation.", ["landscape architect", "landscape architecture"], ["Landscape concept plan", "Outdoor documentation", "Public realm advice"], true),
  specialty("landscaper", "Landscaper", "landscaping-pools", "Landscaping, retaining, planting, and outdoor construction.", ["landscaper", "landscaping", "garden construction"], ["Landscape a backyard", "Build garden beds", "Outdoor makeover"], true),
  specialty("locksmith", "Locksmith", "other-skill", "Lock installation, rekeying, lockouts, and security hardware.", ["locksmith", "locks", "rekey", "lockout"], ["Rekey a house", "Emergency lockout", "Install a deadlock"], true),
  specialty("mechanic", "Mechanic & Auto Electrical", "mechanics", "Vehicle servicing, mechanical repair, and auto electrical work.", ["mechanic", "auto electrical", "car service", "logbook"], ["Logbook service", "Diagnose a starting fault", "Auto electrical repair"], true),
  specialty("metal-fabrication", "Metal Fabrication", "welding", "Custom metal fabrication, gates, frames, and site metalwork.", ["fabrication", "metalwork", "steel", "aluminium"], ["Fabricate a steel gate", "Custom brackets", "Site metal repairs"], true),
  specialty("painter-decorator", "Painter & Decorator", "painting", "Interior and exterior painting, decorating, and finishing.", ["painter", "decorator", "painting", "repaint"], ["Repaint a house exterior", "Interior repaint", "Heritage colour work"], true),
  specialty("paving", "Paving", "landscaping-pools", "Pavers, pathways, courtyards, and paved outdoor areas.", ["paving", "pavers", "courtyard"], ["Pave a courtyard", "Relay uneven pavers", "Path paving"], false),
  specialty("pergolas-verandahs", "Pergolas & Verandahs", "carpentry", "Pergolas, verandahs, and outdoor timber structures.", ["pergola", "verandah", "patio cover"], ["Build a pergola", "Repair a verandah", "Replace verandah posts"], true),
  specialty("pest-control-termite-inspections", "Pest Control & Termite Inspections", "other-skill", "Pest treatment, termite inspections, and prevention.", ["pest control", "termite", "inspection", "cockroach"], ["Termite inspection", "General pest spray", "Rodent treatment"], true),
  specialty("plastering-gyprock", "Plastering & Gyprock", "building", "Plasterboard, gyprock, cornices, and plaster repairs.", ["plasterer", "gyprock", "plasterboard", "cornice"], ["Hang gyprock", "Patch plaster", "Replace cornices"], false),
  specialty("plumber", "Plumber", "plumbing", "Plumbing repairs, installations, leaks, and bathroom fit-offs.", ["plumber", "plumbing", "leak", "blocked drain"], ["Fix a leaking tap", "Clear a blocked drain", "Bathroom plumbing fit-off"], true),
  specialty("pool-builder", "Pool Builder", "landscaping-pools", "Swimming pool construction coordination and pool building.", ["pool builder", "swimming pool", "concrete pool"], ["Build a concrete pool", "Pool renovation", "Plunge pool install"], true),
  specialty("pool-fencing", "Pool Fencing", "landscaping-pools", "Compliant pool fencing, gates, and barrier repairs.", ["pool fence", "pool gate", "barrier"], ["Install pool fencing", "Repair a pool gate", "Compliance upgrade"], true),
  specialty("pool-maintenance-repairs", "Pool Maintenance & Repairs", "landscaping-pools", "Pool cleaning, equipment repair, and water care.", ["pool maintenance", "pool repair", "pool pump"], ["Regular pool service", "Replace a pool pump", "Fix a pool leak"], false),
  specialty("pressure-cleaning", "Pressure Cleaning", "cleaning", "High-pressure cleaning for driveways, houses, and outdoor areas.", ["pressure cleaning", "high pressure", "water blast"], ["Pressure clean a driveway", "Wash a house exterior", "Clean a courtyard"], false),
  specialty("project-management", "Project Management", "consulting", "Construction and workplace project coordination.", ["project manager", "project management", "site coordination"], ["Coordinate a renovation", "Manage a fit-out", "Program of works"], false),
  specialty("rainwater-tanks", "Rainwater Tanks", "plumbing", "Rainwater tank supply coordination, installation, and pumps.", ["rainwater tank", "water tank", "tank pump"], ["Install a rainwater tank", "Connect tank to laundry", "Repair a tank pump"], true),
  specialty("rendering", "Rendering", "painting", "Cement, acrylic, and texture rendering for walls and facades.", ["renderer", "rendering", "acrylic render"], ["Render a brick wall", "Repair cracked render", "Texture coat a facade"], false),
  specialty("retaining-walls", "Retaining Walls", "landscaping-pools", "Timber, concrete sleeper, block, and stone retaining walls.", ["retaining wall", "sleeper wall", "block wall"], ["Build a sleeper retaining wall", "Replace a failed wall", "Garden terrace wall"], true),
  specialty("roof-cleaning-restoration", "Roof Cleaning & Restoration", "roofing", "Roof cleaning, restoration, pointing, and protective coatings.", ["roof restoration", "roof cleaning", "repoint"], ["Restore a tiled roof", "Clean a metal roof", "Repoint ridge capping"], true),
  specialty("roof-plumbing", "Roof Plumbing", "roofing", "Roof plumbing, flashings, valleys, and rainwater goods.", ["roof plumber", "flashing", "valley", "box gutter"], ["Replace flashings", "Repair a leaking valley", "Box gutter repair"], true),
  specialty("roof-repairs", "Roof Repairs", "roofing", "Leak tracing and roof repairs for tiles and metal roofs.", ["roof repair", "roof leak", "broken tile"], ["Trace a roof leak", "Replace broken tiles", "Repair metal roof sheets"], true),
  specialty("roof-tiling", "Roof Tiling", "roofing", "Roof tile installation, replacement, and re-bedding.", ["roof tiler", "roof tiles", "rebed"], ["Retile a roof", "Rebed ridge capping", "Replace damaged tiles"], true),
  specialty("roofer", "Roofer", "roofing", "Roofing repairs, restorations, and new roof work.", ["roofer", "roofing", "metal roof", "tiles"], ["Repair a leaking roof", "Replace roof sheets", "New roof installation"], true),
  specialty("rubbish-skip-bin-removal", "Rubbish & Skip Bin Removal", "transport-logistics", "Skip bins, rubbish removal, and site clean-up haulage.", ["skip bin", "rubbish removal", "waste"], ["Hire a skip bin", "Green waste removal", "Renovation rubbish removal"], false),
  specialty("scaffolding", "Scaffolding", "building", "Scaffold hire, erect, and dismantle for lawful building work.", ["scaffolding", "scaffold", "edge protection"], ["Erect house scaffold", "Roof edge protection", "Scaffold for painting"], true),
  specialty("shopfitting", "Shopfitting", "building", "Retail, office, and commercial shopfitting.", ["shopfitting", "fitout", "retail fitout"], ["Shop fit-out", "Office partition works", "Retail joinery install"], true),
  specialty("shower-screens", "Shower Screens", "other-skill", "Shower screen supply coordination, installation, and repairs.", ["shower screen", "semi frameless", "frameless"], ["Replace a shower screen", "Install a frameless screen", "Repair a leaking screen"], false),
  specialty("skylights", "Skylights", "roofing", "Skylight installation, replacement, and leak repairs.", ["skylight", "roof window", "velux"], ["Install a skylight", "Replace a leaking skylight", "Fit a solar tube"], true),
  specialty("solar-panels-batteries", "Solar Panels & Batteries", "solar", "Solar PV, batteries, and related energy upgrades.", ["solar", "battery", "pv", "inverter"], ["Install rooftop solar", "Add a home battery", "Replace a solar inverter"], true),
  specialty("stonemason", "Stonemason", "building", "Stone walls, features, repairs, and masonry restoration.", ["stonemason", "stonework", "sandstone"], ["Repair sandstone", "Build a stone wall", "Stone feature restoration"], true),
  specialty("structural-engineer", "Structural Engineer", "engineering", "Structural engineering advice, design, and certification support.", ["structural engineer", "engineering", "beam design"], ["Beam sizing", "Structural inspection", "Engineering certificate"], true),
  specialty("stump-grinding", "Stump Grinding", "landscaping-pools", "Tree stump grinding and stump removal.", ["stump grinding", "stump removal", "tree stump"], ["Grind a tree stump", "Remove multiple stumps", "Clear stumps after tree removal"], false),
  specialty("swimming-pool-construction", "Swimming Pool Construction", "landscaping-pools", "New pool construction, shells, and surrounding works.", ["pool construction", "new pool", "fibreglass pool"], ["Install a fibreglass pool", "Concrete pool construction", "Pool surround works"], true),
  specialty("tiler", "Tiler (Wall & Floor)", "other-skill", "Wall and floor tiling for wet areas, kitchens, and living spaces.", ["tiler", "tiling", "wall tiles", "floor tiles"], ["Retile a bathroom", "Lay floor tiles", "Kitchen splashback tiling"], false),
  specialty("timber-flooring", "Timber Flooring", "carpentry", "Timber, hybrid, and engineered floor installation and repairs.", ["timber flooring", "floorboards", "hybrid floor"], ["Install timber floors", "Repair floorboards", "Lay hybrid flooring"], false),
  specialty("underpinning", "Underpinning", "building", "Foundation underpinning and footing repairs.", ["underpinning", "footings", "subsidence"], ["Underpin a sinking wall", "Footing repair", "Foundation stabilisation"], true),
  specialty("upholstery", "Upholstery", "other-skill", "Furniture reupholstery, repairs, and cushion work.", ["upholstery", "reupholster", "sofa repair"], ["Reupholster a sofa", "Recover dining chairs", "Repair outdoor cushions"], false),
  specialty("ventilation", "Ventilation", "hvac", "Mechanical ventilation, exhaust fans, and indoor air movement.", ["ventilation", "exhaust fan", "hrv"], ["Install bathroom exhaust", "Roof ventilation", "Kitchen extraction"], true),
  specialty("wardrobe-storage-installation", "Wardrobe & Storage Installation", "carpentry", "Built-in wardrobes, storage systems, and robe fit-outs.", ["wardrobe", "storage", "built in robe"], ["Install a built-in wardrobe", "Garage storage system", "Replace robe internals"], false),
  specialty("waterproofing", "Waterproofing", "building", "Wet-area, balcony, roof, and below-ground waterproofing.", ["waterproofing", "membrane", "wet area", "balcony leak"], ["Waterproof a bathroom", "Repair a leaking balcony", "Below-ground membrane"], true),
  specialty("welding", "Welding", "welding", "On-site and workshop welding for repairs and fabrication.", ["welder", "welding", "mig", "stick"], ["Weld a trailer repair", "On-site steel weld", "Repair a metal gate"], true),
  specialty("window-cleaning", "Window Cleaning", "cleaning", "Interior and exterior window cleaning for homes and businesses.", ["window cleaning", "glass clean", "high windows"], ["Clean house windows", "Shopfront window clean", "High-level window clean"], false),
  specialty("window-installation-repairs", "Window Installation & Repairs", "other-skill", "Window installation, repairs, and hardware replacement.", ["windows", "window repair", "aluminium windows"], ["Replace a window", "Repair window hardware", "Install new aluminium windows"], true),
  specialty("window-tinting", "Window Tinting", "other-skill", "Residential, commercial, and automotive window tinting.", ["window tint", "tinting", "film"], ["Tint home windows", "Office glare film", "Car window tint"], false),
  specialty("labourer", "General Labourer", "general-labour", "General labour for lawful site, warehouse, and property work.", ["labourer", "general labour", "site labour"], ["Site clean-up labour", "Assist a trade", "Yard labour"], false),
  specialty("site-hand-trade-assistant", "Site Hand & Trade Assistant", "general-labour", "Trade assistants and site hands supporting licensed trades.", ["site hand", "trade assistant", "offsider"], ["Assist a carpenter", "Site hand for a builder", "Materials handling"], false),
  specialty("apprentice-trainee", "Apprentice & Trainee", "apprentices", "Apprentices and trainees seeking supervised lawful experience.", ["apprentice", "trainee", "apprenticeship"], ["Electrical apprentice placement", "Carpentry trainee", "Hospitality trainee"], false),
  specialty("registered-nurse", "Registered Nurse", "nursing", "Registered nursing for lawful clinical and community care.", ["registered nurse", "rn", "nursing"], ["Clinic nursing shift", "Community nursing visit", "Aged-care RN cover"], true),
  specialty("enrolled-nurse", "Enrolled Nurse", "nursing", "Enrolled nursing support in lawful care settings.", ["enrolled nurse", "en", "nursing"], ["Enrolled nurse shift", "Residential care EN", "Clinic support"], true),
  specialty("nurse-educator", "Nurse Educator", "nurse-education", "Nurse education, clinical teaching, and health-skills training.", ["nurse educator", "clinical educator", "nursing education"], ["Clinical skills workshop", "Nurse orientation training", "CPD session"], true),
  specialty("doctor-gp", "Doctor & GP", "medicine", "Doctors and GPs listing lawful medical services.", ["doctor", "gp", "medical practitioner"], ["GP consult", "Workplace medical", "Telehealth medical service"], true),
  specialty("allied-health-physio", "Allied Health & Physio", "allied-health", "Physiotherapy and other allied health services.", ["physio", "physiotherapy", "allied health"], ["Physio assessment", "Rehab session", "Workplace allied health"], true),
  specialty("ndis-support-worker", "NDIS Support Worker", "ndis-support", "NDIS support work and daily living assistance.", ["ndis", "support worker", "disability support"], ["Community access support", "Daily living assistance", "In-home NDIS support"], true),
  specialty("ndis-support-coordinator", "NDIS Support Coordinator", "ndis-coordination", "NDIS support coordination to help participants use a plan.", ["support coordinator", "ndis coordination"], ["Plan implementation support", "Provider linkage", "Coordination review"], true),
  specialty("ndis-plan-manager", "NDIS Plan Manager", "ndis-plan-management", "NDIS plan management for invoices and provider payments.", ["plan manager", "ndis plan management"], ["Plan management setup", "Invoice processing", "Budget tracking"], true),
  specialty("teacher-tutor", "Teacher & Tutor", "teaching", "Classroom teaching, relief teaching, and tutoring.", ["teacher", "tutor", "relief teaching"], ["Relief teaching day", "Maths tutoring", "Exam preparation"], true),
  specialty("vet-trainer-rto", "VET Trainer & RTO", "trade-education", "Vocational trainers, assessors, and RTO delivery.", ["vet trainer", "rto", "vocational", "tafe"], ["Deliver a short course", "Workplace assessment", "Trade training"], true),
  specialty("english-language-teacher", "English Language Teacher", "english-teaching", "English teaching for migrants, students, and workplaces.", ["english teacher", "esl", "eal", "ielts"], ["Workplace English class", "IELTS tutoring", "Migrant English lessons"], true),
  specialty("civil-engineer", "Civil Engineer", "engineering", "Civil engineering design, site advice, and documentation.", ["civil engineer", "civil engineering"], ["Drainage design", "Site civil advice", "Pavement design"], true),
  specialty("electrical-engineer", "Electrical Engineer", "engineering", "Electrical engineering design and technical advice.", ["electrical engineer", "power systems"], ["Electrical design", "Load assessment", "Engineering review"], true),
  specialty("mechanical-engineer", "Mechanical Engineer", "engineering", "Mechanical engineering design, plant, and systems advice.", ["mechanical engineer", "hvac design", "plant"], ["Mechanical design", "Plant assessment", "Services engineering"], true),
  specialty("surveyor", "Surveyor", "surveying", "Land and identification surveying.", ["surveyor", "land survey", "identification survey"], ["Boundary survey", "Identification survey", "Set-out survey"], true),
  specialty("lawyer-solicitor", "Lawyer & Solicitor", "legal-services", "Lawyers and solicitors offering lawful legal work.", ["lawyer", "solicitor", "legal advice"], ["Contract review", "Legal advice session", "Dispute correspondence"], true),
  specialty("conveyancer", "Conveyancer", "legal-services", "Property conveyancing for buyers and sellers.", ["conveyancer", "conveyancing", "settlement"], ["Residential conveyance", "Contract review", "Settlement coordination"], true),
  specialty("accountant-tax-agent", "Accountant & Tax Agent", "accounting", "Accounting, tax returns, and tax agent services.", ["accountant", "tax agent", "tax return"], ["Annual tax return", "BAS preparation", "Business accounts"], true),
  specialty("bookkeeper", "Bookkeeper", "accounting", "Bookkeeping, payroll support, and accounts processing.", ["bookkeeper", "bookkeeping", "payroll", "bas"], ["Monthly bookkeeping", "Payroll processing", "Reconcile accounts"], false),
  specialty("business-consultant", "Business Consultant", "consulting", "Business, operations, and management consulting.", ["consultant", "business consultant", "advisor"], ["Business review", "Operations advice", "Tender support"], false),
  specialty("insurance-broker", "Insurance Broker", "insurance-broking", "Independent insurance broking for people and businesses.", ["insurance broker", "broker", "cover"], ["Review business insurance", "Arrange public liability", "Renew a policy"], true),
  specialty("mortgage-finance-broker", "Mortgage & Finance Broker", "money-broking", "Mortgage and finance broking for lawful lending.", ["mortgage broker", "finance broker", "home loan"], ["Home loan comparison", "Refinance advice", "Asset finance"], true),
  specialty("it-support-computer-repairs", "IT Support & Computer Repairs", "it-technology", "Computer repair, IT support, and small-business technology help.", ["it support", "computer repair", "helpdesk"], ["Repair a laptop", "Set up a home office", "Small business IT support"], false),
  specialty("software-web-developer", "Software & Web Developer", "it-technology", "Software, websites, and application development.", ["developer", "web developer", "software", "website"], ["Build a website", "Fix a web app", "Custom software task"], false),
  specialty("cybersecurity-specialist", "Cybersecurity Specialist", "it-technology", "Cybersecurity advice, hardening, and incident support.", ["cybersecurity", "security audit", "infosec"], ["Security review", "Account hardening", "Incident response advice"], false),
  specialty("graphic-designer-media", "Graphic Designer & Media", "creative-media", "Graphic design, branding, and media production support.", ["graphic designer", "branding", "design"], ["Logo design", "Brochure layout", "Social media graphics"], false),
  specialty("photographer-videographer", "Photographer & Videographer", "creative-media", "Photography and videography for events, property, and business.", ["photographer", "videographer", "photo", "video"], ["Real estate photography", "Event video", "Headshot session"], false),
  specialty("chef-hospitality", "Chef & Hospitality", "hospitality", "Chefs, cooks, and hospitality staff for lawful service work.", ["chef", "cook", "hospitality", "catering"], ["Private chef booking", "Cafe shift cover", "Event catering"], false),
  specialty("delivery-transport-driver", "Delivery & Transport Driver", "transport-logistics", "Delivery, courier, and transport driving.", ["driver", "delivery", "courier", "transport"], ["Local courier run", "Furniture delivery", "Freight movement"], true),
  specialty("forklift-warehouse-operator", "Forklift & Warehouse Operator", "transport-logistics", "Forklift operation and warehouse work.", ["forklift", "warehouse", "picker", "storeperson"], ["Warehouse shift", "Forklift unloading", "Pick and pack"], true),
  specialty("security-guard", "Security Guard", "other-skill", "Licensed security guarding for sites, events, and premises.", ["security guard", "crowd control", "static guard"], ["Event security", "Site static guard", "Retail security"], true),
  specialty("event-venue-support", "Event & Venue Support", "hospitality", "Event setup, venue support, and hospitality event crews.", ["events", "venue", "event staff", "bump in"], ["Event bump-in", "Venue ushering", "Function support"], false),
  specialty("other-lawful-skill", "Other Lawful Skill", "other-skill", "Any other lawful skill, trade, profession, or service not listed above.", ["other", "other skills", "unlisted", "custom skill"], ["Unlisted lawful service", "Specialist niche skill", "Custom request"], false),
  specialty("cleaner", "Cleaner", "cleaning", "Domestic and general cleaning for homes, rentals, and workplaces.", ["cleaner", "cleaning", "house clean"], ["Regular house clean", "Spring clean", "Office tidy"], false),
  specialty("fencer", "Fencer", "landscaping-pools", "Fence construction and repair across common fencing types.", ["fencer", "fencing contractor"], ["New boundary fence", "Farm fencing", "Fence repair"], false),
  specialty("glazier", "Glazier", "other-skill", "Glazing trade work for windows, doors, and glass repairs.", ["glazier", "glazing trade"], ["Emergency glass replacement", "Shower glass", "Window reglaze"], true),
  specialty("waterproofer", "Waterproofer", "building", "Specialist waterproofing applicators for wet areas and structures.", ["waterproofer", "waterproofing contractor"], ["Apply wet-area membrane", "Balcony waterproofing", "Planter box membrane"], true),
  specialty("hvac-technician", "HVAC Technician", "hvac", "Heating, ventilation, and air-conditioning technicians.", ["hvac technician", "refrigeration mechanic"], ["HVAC fault find", "Commission a system", "Seasonal HVAC service"], true),
  specialty("solar-installer", "Solar Installer", "solar", "Accredited solar installers for PV and battery systems.", ["solar installer", "cec installer"], ["Rooftop PV install", "Battery retrofit", "Solar service call"], true),
  specialty("plasterer", "Plasterer", "building", "Solid plaster, patching, and finishing plaster work.", ["plasterer", "solid plaster"], ["Patch interior plaster", "Repair cornice", "Finish plaster walls"], false),
  specialty("cabinet-installer", "Cabinet Installer", "carpentry", "Install kitchens, vanities, and prefabricated cabinetry.", ["cabinet installer", "kitchen install"], ["Install flat-pack kitchen", "Fit a vanity", "Adjust cabinet doors"], false),
  specialty("office-cleaning", "Office Cleaning", "cleaning", "Regular and one-off office cleaning.", ["office cleaning", "workplace clean"], ["Weekly office clean", "After-hours clean", "Boardroom reset"], false),
  specialty("ndis-allied-health-provider", "NDIS Allied Health Provider", "ndis-allied-health", "Allied health supports delivered as lawful NDIS work.", ["ndis allied health", "ndis physio", "ndis ot"], ["NDIS physio session", "NDIS OT assessment", "Therapy support"], true),
  specialty("care-support-worker", "Care & Support Worker", "care-support", "Aged care, disability, and community care support.", ["carer", "aged care", "care worker"], ["In-home aged care", "Community care visit", "Respite support"], true),
  specialty("workplace-safety-trainer", "Workplace Safety Trainer", "workplace-training", "WHS, first aid, and workplace safety training.", ["whs trainer", "first aid trainer", "safety training"], ["First aid course", "White card support training", "WHS induction"], true),
  specialty("financial-adviser", "Financial Adviser", "financial-services", "Lawful financial advice and related financial services.", ["financial adviser", "financial planner"], ["Retirement advice", "Insurance needs review", "Financial plan"], true),
  specialty("insurer-provider", "Insurer", "insurer", "Insurers offering public liability, HBCF, and other lawful cover.", ["insurer", "insurance company", "hbcf"], ["Public liability cover", "HBCF enquiry", "Business insurance quote"], true),
  specialty("lender-finance-company", "Lender & Finance Company", "lending", "Lenders and finance companies offering lawful lending.", ["lender", "finance company", "loan"], ["Business loan enquiry", "Equipment finance", "Personal lending"], true),
  specialty("other-training-provider", "Other Training Provider", "other-training", "Other trainers, coaches, and educators listing teaching work.", ["trainer", "coach", "educator"], ["Short course", "Workplace coaching", "Skills workshop"], false),
  specialty("other-business-service", "Other Business Service", "other-business", "Any other lawful business offering goods or services.", ["other business", "supplier", "service business"], ["Local business service", "Supply and install", "Specialist business task"], false),
] as const;

export const CORE_SPECIALTY_SLUGS = CORE_SPECIALTIES.map((item) => item.slug);

export const WORLDWIDE_SPECIALTIES: readonly Specialty[] = [
  specialty("general-practitioner-family-medicine", "General Practitioner & Family Medicine", "medicine", "GPs and family medicine practitioners listing lawful primary-care services. Uber Tradies does not provide medical care.", ["gp", "family medicine", "general practitioner", "primary care"], ["Family medicine consult", "Chronic-care review", "Workplace GP service"], true, "medical"),
  specialty("medical-specialists-surgeons", "Medical Specialists & Surgeons", "medicine", "Medical specialists and surgeons listing lawful specialist services. Clients must verify registration independently.", ["specialist", "surgeon", "consultant physician"], ["Specialist opinion", "Surgical consult", "Post-operative review"], true, "medical"),
  specialty("emergency-critical-care-medicine", "Emergency & Critical Care Medicine", "medicine", "Emergency and critical-care clinicians listing lawful acute-care services.", ["emergency medicine", "icu", "critical care", "ed doctor"], ["Emergency medicine cover", "ICU locum", "Critical-care review"], true, "medical"),
  specialty("anaesthetics", "Anaesthetics", "medicine", "Anaesthetists listing lawful anaesthetic and perioperative services.", ["anaesthetist", "anesthesiologist", "anaesthetics"], ["Anaesthetic consult", "Perioperative cover", "Pain-procedure support"], true, "medical"),
  specialty("cardiology", "Cardiology", "medicine", "Cardiologists listing lawful cardiac assessment and specialist services.", ["cardiologist", "cardiology", "heart specialist"], ["Cardiology consult", "ECG review", "Cardiac follow-up"], true, "medical"),
  specialty("dermatology", "Dermatology", "medicine", "Dermatologists listing lawful skin specialist services.", ["dermatologist", "dermatology", "skin specialist"], ["Skin check", "Dermatology consult", "Lesion review"], true, "medical"),
  specialty("obstetrics-gynaecology", "Obstetrics & Gynaecology", "medicine", "Obstetricians and gynaecologists listing lawful women's health services.", ["obstetrician", "gynaecologist", "obgyn", "maternity"], ["Antenatal consult", "Gynaecology review", "Postnatal specialist visit"], true, "medical"),
  specialty("paediatrics", "Paediatrics", "medicine", "Paediatricians listing lawful child-health specialist services.", ["paediatrician", "pediatrician", "child specialist"], ["Paediatric consult", "Child development review", "Paediatric follow-up"], true, "medical"),
  specialty("psychiatry", "Psychiatry", "medicine", "Psychiatrists listing lawful mental-health medical services.", ["psychiatrist", "psychiatry", "mental health doctor"], ["Psychiatric assessment", "Medication review", "Telehealth psychiatry"], true, "medical"),
  specialty("radiology-medical-imaging", "Radiology & Medical Imaging", "medicine", "Radiologists and medical imaging providers listing lawful imaging services.", ["radiologist", "medical imaging", "xray", "mri", "ultrasound"], ["Imaging report", "Ultrasound booking support", "Radiology consult"], true, "medical"),
  specialty("pathology-lab-medicine", "Pathology & Lab Medicine", "medicine", "Pathologists and laboratory medicine providers listing lawful diagnostic services.", ["pathology", "lab medicine", "blood test", "laboratory"], ["Pathology collection support", "Lab result review", "Diagnostic pathology service"], true, "medical"),
  specialty("dentistry-orthodontics", "Dentistry & Orthodontics", "allied-health", "Dentists and orthodontists listing lawful dental services.", ["dentist", "orthodontist", "dentistry", "braces"], ["Dental check-up", "Orthodontic consult", "Emergency dental visit"], true, "medical"),
  specialty("optometry", "Optometry", "allied-health", "Optometrists listing lawful eye-care and vision services.", ["optometrist", "optometry", "eye test"], ["Eye examination", "Contact lens review", "Vision assessment"], true, "medical"),
  specialty("pharmacy-pharmacists", "Pharmacy & Pharmacists", "allied-health", "Pharmacists and pharmacies listing lawful medicines advice and dispensing support.", ["pharmacist", "pharmacy", "chemist"], ["Medication review", "Pharmacy consult", "Webster-pack support"], true, "medical"),
  specialty("midwifery", "Midwifery", "nursing", "Midwives listing lawful pregnancy, birth, and postnatal care.", ["midwife", "midwifery", "antenatal"], ["Antenatal midwife visit", "Postnatal home visit", "Lactation support"], true, "medical"),
  specialty("nurse-practitioner", "Nurse Practitioner", "nursing", "Nurse practitioners listing lawful advanced nursing services.", ["nurse practitioner", "np", "advanced practice nurse"], ["NP clinic consult", "Chronic-disease review", "Community NP visit"], true, "medical"),
  specialty("nurse-educator-clinical-facilitator", "Nurse Educator & Clinical Facilitator", "nurse-education", "Nurse educators and clinical facilitators listing lawful clinical teaching.", ["nurse educator", "clinical facilitator", "clinical educator"], ["Student nurse facilitation", "Ward orientation", "Clinical skills teaching"], true, "medical"),
  specialty("paramedic-patient-transport", "Paramedic & Patient Transport", "care-support", "Paramedics and patient-transport providers listing lawful pre-hospital and transfer services.", ["paramedic", "ambulance", "patient transport", "nets"], ["Non-emergency patient transfer", "Event paramedic cover", "Clinic transport assist"], true, "medical"),
  specialty("physiotherapy", "Physiotherapy", "allied-health", "Physiotherapists listing lawful assessment, rehabilitation, and mobility services.", ["physiotherapist", "physiotherapy", "physio"], ["Musculoskeletal assessment", "Post-op rehab", "Home physio visit"], true, "medical"),
  specialty("occupational-therapy", "Occupational Therapy", "allied-health", "Occupational therapists listing lawful functional assessment and daily-living support.", ["occupational therapist", "ot", "occupational therapy"], ["Home OT assessment", "Functional capacity review", "Equipment prescription support"], true, "medical"),
  specialty("speech-pathology", "Speech Pathology", "allied-health", "Speech pathologists listing lawful communication and swallowing services.", ["speech pathologist", "speech therapy", "slt"], ["Speech assessment", "Swallowing review", "Paediatric speech session"], true, "medical"),
  specialty("psychology-mental-health-counselling", "Psychology & Mental Health Counselling", "allied-health", "Psychologists and mental-health counsellors listing lawful talking-therapy services.", ["psychologist", "counsellor", "mental health", "therapy"], ["Psychology session", "Counselling appointment", "Workplace mental-health support"], true, "medical"),
  specialty("social-work", "Social Work", "care-support", "Social workers listing lawful psychosocial assessment and support.", ["social worker", "social work", "case work"], ["Psychosocial assessment", "Family support planning", "Hospital discharge social work"], true, "medical"),
  specialty("dietetics-nutrition", "Dietetics & Nutrition", "allied-health", "Dietitians and nutrition professionals listing lawful dietary advice.", ["dietitian", "nutritionist", "dietetics"], ["Dietitian consult", "Nutrition plan", "Aged-care menu review"], true, "medical"),
  specialty("podiatry", "Podiatry", "allied-health", "Podiatrists listing lawful foot-care and mobility services.", ["podiatrist", "podiatry", "foot care"], ["Podiatry assessment", "Diabetic foot review", "Home podiatry visit"], true, "medical"),
  specialty("chiropractic-osteopathy", "Chiropractic & Osteopathy", "allied-health", "Chiropractors and osteopaths listing lawful musculoskeletal services.", ["chiropractor", "osteopath", "chiropractic"], ["Chiropractic consult", "Osteopathy session", "Musculoskeletal review"], true, "medical"),
  specialty("audiology", "Audiology", "allied-health", "Audiologists listing lawful hearing assessment and rehabilitation.", ["audiologist", "audiology", "hearing"], ["Hearing test", "Hearing-aid review", "Paediatric audiology"], true, "medical"),
  specialty("aged-care-palliative-care", "Aged Care & Palliative Care", "care-support", "Aged-care and palliative-care providers listing lawful later-life and end-of-life support. Uber Tradies does not provide care.", ["aged care", "palliative", "elder care"], ["In-home aged care", "Palliative support visit", "Residential aged-care cover"], true, "medical"),
  specialty("home-health-community-nursing", "Home Health & Community Nursing", "nursing", "Home-health and community nurses listing lawful in-home clinical care.", ["home health", "community nurse", "district nurse"], ["Wound-care home visit", "Community nursing round", "Post-discharge home check"], true, "medical"),
  specialty("dental-hygienist-prosthetist", "Dental Hygienist & Prosthetist", "allied-health", "Dental hygienists, therapists, and prosthetists listing lawful oral-health services.", ["dental hygienist", "prosthetist", "oral health therapist"], ["Scale and clean", "Denture review", "Oral-health education"], true, "medical"),
  specialty("veterinary-animal-health", "Veterinary & Animal Health", "allied-health", "Veterinarians and animal-health providers listing lawful animal-care services.", ["veterinarian", "vet", "animal health"], ["Companion animal consult", "Farm animal visit", "Vaccination clinic"], true, "medical"),
  specialty("ndis-positive-behaviour-support", "NDIS Positive Behaviour Support", "ndis-allied-health", "Positive behaviour support practitioners listing lawful NDIS behaviour-support work. Uber Tradies is not an NDIS provider and does not verify NDIS registration.", ["pbs", "positive behaviour support", "ndis behaviour", "bsp"], ["Behaviour support plan", "PBS practitioner consult", "Restrictive-practice review support"], true, "disability"),
  specialty("ndis-supported-independent-living-sda", "NDIS Supported Independent Living (SIL) & SDA", "ndis-support", "SIL and SDA providers listing lawful supported-accommodation pathways. Clients and funders must verify registration independently.", ["sil", "sda", "supported independent living", "ndis housing"], ["SIL roster enquiry", "SDA vacancy pathway", "Independent-living support"], true, "disability"),
  specialty("my-aged-care-home-care-packages", "My Aged Care & Home Care Packages (Australia)", "care-support", "Providers listing lawful Australian My Aged Care and Home Care Package support. Uber Tradies does not administer government aged-care packages.", ["my aged care", "home care package", "hcp", "chsp"], ["Home Care Package support", "Aged-care assessment pathway", "In-home package services"], true, "disability"),
  specialty("dva-veterans-care-support", "DVA & Veterans Care Support", "care-support", "Providers listing lawful Australian DVA and veterans care support. Clients must verify DVA arrangements independently.", ["dva", "veterans", "veteran care"], ["Veteran home support", "DVA community nursing pathway", "Veterans transport assist"], true, "disability"),
  specialty("workcover-injury-rehabilitation", "WorkCover & Injury Rehabilitation", "allied-health", "Providers listing lawful workplace-injury rehabilitation and return-to-work support.", ["workcover", "workers compensation", "injury rehab", "return to work"], ["Workplace rehab assessment", "Return-to-work plan", "Injury physiotherapy"], true, "disability"),
  specialty("uk-nhs-cqc-social-care-direct-payments", "UK NHS & CQC Social Care / Direct Payments Support", "care-support", "UK providers listing lawful NHS, CQC social-care, and Direct Payments support. Uber Tradies does not provide NHS or council care.", ["nhs", "cqc", "direct payments", "uk social care"], ["Direct Payments support worker", "CQC-regulated care enquiry", "UK home-care visit"], true, "disability"),
  specialty("us-medicaid-hcbs-medicare-home-health", "US Medicaid HCBS & Medicare Home Health Support", "care-support", "US providers listing lawful Medicaid HCBS and Medicare home-health support. Clients must verify payer and licence rules independently.", ["medicaid", "hcbs", "medicare home health", "us home care"], ["HCBS personal care", "Medicare home-health visit", "Community waiver support"], true, "disability"),
  specialty("us-veterans-va-community-care", "US Veterans (VA) Community Care", "care-support", "US providers listing lawful VA community-care and veteran support pathways.", ["va community care", "us veterans", "veteran home care"], ["Veteran community care", "VA home-support enquiry", "Veteran transport assist"], true, "disability"),
  specialty("canada-provincial-disability-home-care", "Canada Provincial Disability & Home Care Support", "care-support", "Canadian providers listing lawful provincial disability and home-care support.", ["canada disability", "provincial home care", "odsp", "clbc"], ["Provincial home-care visit", "Disability support worker", "Community living support"], true, "disability"),
  specialty("nz-whaikaha-egl-acc-support", "New Zealand Whaikaha / Enabling Good Lives (EGL) & ACC Support", "care-support", "New Zealand providers listing lawful Whaikaha, EGL, and ACC support. Clients must verify scheme eligibility independently.", ["whaikaha", "egl", "acc", "enabling good lives"], ["EGL support worker", "ACC rehabilitation assist", "Whaikaha community support"], true, "disability"),
  specialty("international-disability-independent-living", "International Disability & Independent Living Support", "care-support", "Providers listing lawful disability and independent-living support outside a named national scheme.", ["independent living", "disability support", "international disability"], ["Independent-living support", "Community access assistance", "Cross-border disability enquiry"], true, "disability"),
  specialty("respite-carer-support", "Respite & Carer Support", "care-support", "Respite and carer-support providers listing lawful short-break and family-carer assistance.", ["respite", "carer support", "short break"], ["In-home respite", "Carer relief shift", "Overnight respite enquiry"], true, "disability"),
  specialty("assistive-technology-home-modifications", "Assistive Technology & Home Modifications", "ndis-support", "Providers listing lawful assistive technology advice and home-modification pathways.", ["assistive technology", "home modifications", "at", "ramps"], ["Home modification assessment", "Assistive technology trial", "Ramp and rail enquiry"], true, "disability"),
  specialty("solicitor-commercial-lawyer", "Solicitor & Commercial Lawyer", "legal-services", "Solicitors and commercial lawyers listing lawful legal work.", ["solicitor", "commercial lawyer", "corporate lawyer"], ["Commercial contract review", "Business legal advice", "Shareholder agreement"], true, "professions"),
  specialty("barrister-litigation-counsel", "Barrister & Litigation Counsel", "legal-services", "Barristers and litigation counsel listing lawful advocacy and advice.", ["barrister", "litigation counsel", "advocate"], ["Court advocacy brief", "Litigation advice", "Appeal opinion"], true, "professions"),
  specialty("family-lawyer", "Family Lawyer", "legal-services", "Family lawyers listing lawful family-law services.", ["family lawyer", "divorce lawyer", "parenting"], ["Parenting advice", "Property settlement consult", "Family mediation support"], true, "professions"),
  specialty("immigration-migration-lawyer-agent", "Immigration & Migration Lawyer/Agent", "legal-services", "Immigration lawyers and registered migration agents listing lawful migration services.", ["immigration lawyer", "migration agent", "visa"], ["Visa pathway advice", "Sponsorship consult", "Review application support"], true, "professions"),
  specialty("property-conveyancing-lawyer", "Property & Conveyancing Lawyer", "legal-services", "Property and conveyancing lawyers listing lawful property legal work.", ["property lawyer", "conveyancing lawyer"], ["Contract of sale review", "Property settlement", "Title advice"], true, "professions"),
  specialty("employment-workplace-lawyer", "Employment & Workplace Lawyer", "legal-services", "Employment and workplace lawyers listing lawful workplace legal services.", ["employment lawyer", "workplace lawyer", "unfair dismissal"], ["Employment contract review", "Workplace investigation advice", "Unfair dismissal consult"], true, "professions"),
  specialty("intellectual-property-patent-attorney", "Intellectual Property & Patent Attorney", "legal-services", "IP lawyers and patent attorneys listing lawful intellectual-property services.", ["patent attorney", "ip lawyer", "trademark"], ["Patent filing advice", "Trade mark search", "IP licence review"], true, "professions"),
  specialty("notary-public-mediator", "Notary Public & Mediator", "legal-services", "Notaries public and mediators listing lawful witnessing, certification, and mediation.", ["notary", "mediator", "notary public"], ["Document notarisation", "Mediation session", "Affidavit witnessing"], true, "professions"),
  specialty("chartered-accountant-cpa", "Chartered Accountant & CPA", "accounting", "Chartered accountants and CPAs listing lawful accounting services.", ["chartered accountant", "cpa", "ca"], ["Annual accounts", "Management reporting", "Audit preparation"], true, "professions"),
  specialty("tax-agent-bas-agent", "Tax Agent & BAS Agent", "accounting", "Registered tax agents and BAS agents listing lawful tax services.", ["tax agent", "bas agent", "tax return"], ["Income tax return", "BAS lodgement", "Tax planning consult"], true, "professions"),
  specialty("external-internal-auditor", "External & Internal Auditor", "accounting", "External and internal auditors listing lawful assurance work.", ["auditor", "internal audit", "external audit"], ["Internal audit review", "Financial statement audit", "Control testing"], true, "professions"),
  specialty("virtual-cfo-financial-controller", "Virtual CFO & Financial Controller", "accounting", "Virtual CFOs and financial controllers listing lawful finance leadership.", ["virtual cfo", "financial controller", "fractional cfo"], ["Cash-flow forecast", "Board finance pack", "Month-end close"], false, "professions"),
  specialty("chemical-process-engineer", "Chemical & Process Engineer", "engineering", "Chemical and process engineers listing lawful process design and advice.", ["chemical engineer", "process engineer"], ["Process design review", "Plant optimisation", "Hazard study support"], true, "professions"),
  specialty("environmental-engineer", "Environmental Engineer", "engineering", "Environmental engineers listing lawful environmental assessment and design.", ["environmental engineer", "contamination", "epa"], ["Environmental assessment", "Remediation advice", "Stormwater quality design"], true, "professions"),
  specialty("mining-geotechnical-engineer", "Mining & Geotechnical Engineer", "engineering", "Mining and geotechnical engineers listing lawful ground and resource engineering.", ["geotechnical", "mining engineer", "soil"], ["Geotech investigation", "Slope stability advice", "Mine design review"], true, "professions"),
  specialty("marine-offshore-engineer", "Marine & Offshore Engineer", "engineering", "Marine and offshore engineers listing lawful vessel and offshore engineering.", ["marine engineer", "offshore engineer"], ["Vessel systems review", "Offshore structure advice", "Marine survey support"], true, "professions"),
  specialty("aerospace-engineer", "Aerospace Engineer", "engineering", "Aerospace engineers listing lawful aircraft and space-systems engineering.", ["aerospace engineer", "aeronautical"], ["Aircraft systems review", "Aerospace design advice", "Certification support"], true, "professions"),
  specialty("biomedical-engineer", "Biomedical Engineer", "engineering", "Biomedical engineers listing lawful medical-device and clinical engineering.", ["biomedical engineer", "clinical engineer"], ["Medical device assessment", "Hospital equipment review", "Biomedical design advice"], true, "professions"),
  specialty("architect", "Architect", "architecture-design", "Registered architects listing lawful architectural services.", ["architect", "registered architect"], ["Concept design", "DA documentation", "Construction-phase advice"], true, "professions"),
  specialty("urban-town-planner", "Urban & Town Planner", "architecture-design", "Urban and town planners listing lawful planning advice and applications.", ["town planner", "urban planner", "planning"], ["DA planning report", "Rezoning advice", "Planning appeal support"], true, "professions"),
  specialty("landscape-architect", "Landscape Architect", "architecture-design", "Landscape architects listing lawful landscape design and documentation.", ["landscape architect"], ["Landscape masterplan", "Public-realm design", "Planting documentation"], true, "professions"),
  specialty("quantity-surveyor", "Quantity Surveyor", "surveying", "Quantity surveyors listing lawful cost planning and measurement.", ["quantity surveyor", "qs", "cost planner"], ["Cost plan", "Progress claim assessment", "Bill of quantities"], true, "professions"),
  specialty("land-cadastral-surveyor", "Land & Cadastral Surveyor", "surveying", "Land and cadastral surveyors listing lawful boundary and title surveys.", ["cadastral surveyor", "land surveyor", "boundary"], ["Boundary redefinition", "Subdivision survey", "Identification survey"], true, "professions"),
  specialty("building-certifier-town-planning-consultant", "Building Certifier & Town Planning Consultant", "surveying", "Building certifiers and town-planning consultants listing lawful approval support.", ["building certifier", "town planning consultant", "pca"], ["Construction certificate", "Occupation certificate", "Planning consultant advice"], true, "professions"),
  specialty("real-estate-agent-buyers-agent", "Real Estate Agent & Buyer's Agent", "other-business", "Licensed real estate and buyer's agents listing lawful property agency.", ["real estate agent", "buyers agent", "realtor"], ["Property appraisal", "Buyer advocacy", "Sales campaign"], true, "professions"),
  specialty("property-strata-manager", "Property & Strata Manager", "other-business", "Property and strata managers listing lawful management services.", ["property manager", "strata manager", "body corporate"], ["Residential tenancy management", "Strata levy administration", "Routine inspection"], true, "professions"),
  specialty("property-valuer", "Property Valuer", "consulting", "Property valuers listing lawful valuation services.", ["valuer", "property valuation", "appraiser"], ["Market valuation", "Insurance valuation", "Mortgage valuation"], true, "professions"),
  specialty("insurance-broker-underwriter", "Insurance Broker & Underwriter", "insurance-broking", "Insurance brokers and underwriters listing lawful cover arrangement.", ["insurance broker", "underwriter"], ["Policy placement", "Underwriting review", "Claims advocacy"], true, "professions"),
  specialty("financial-adviser-wealth-planner", "Financial Adviser & Wealth Planner", "financial-services", "Licensed financial advisers and wealth planners listing lawful advice.", ["financial adviser", "wealth planner", "afsl"], ["Statement of advice", "Retirement plan", "Investment review"], true, "professions"),
  specialty("software-full-stack-engineer", "Software & Full-Stack Engineer", "it-technology", "Software and full-stack engineers listing lawful application development.", ["full stack", "software engineer", "developer"], ["Build a web app", "API integration", "Code review"], false, "professions"),
  specialty("cloud-devops-engineer", "Cloud & DevOps Engineer", "it-technology", "Cloud and DevOps engineers listing lawful infrastructure and delivery work.", ["devops", "cloud engineer", "aws", "azure"], ["Cloud migration", "CI/CD pipeline", "Infrastructure review"], false, "professions"),
  specialty("ai-data-scientist", "AI & Data Scientist", "it-technology", "AI and data scientists listing lawful analytics and machine-learning work.", ["data scientist", "machine learning", "ai"], ["Data analysis", "Model prototype", "Dashboard build"], false, "professions"),
  specialty("cybersecurity-penetration-tester", "Cybersecurity & Penetration Tester", "it-technology", "Cybersecurity specialists and penetration testers listing lawful security assessments.", ["penetration tester", "pentest", "cybersecurity"], ["External pentest", "Security review", "Incident advice"], false, "professions"),
  specialty("network-systems-engineer", "Network & Systems Engineer", "it-technology", "Network and systems engineers listing lawful infrastructure support.", ["network engineer", "systems engineer", "sysadmin"], ["Network design", "Server hardening", "Office network upgrade"], false, "professions"),
  specialty("erp-crm-consultant", "ERP & CRM Consultant", "consulting", "ERP and CRM consultants listing lawful systems implementation advice.", ["erp", "crm", "salesforce", "sap"], ["CRM setup", "ERP process mapping", "System health check"], false, "professions"),
  specialty("science-research-consultant", "Science & Research Consultant", "consulting", "Science and research consultants listing lawful research and technical advice.", ["research consultant", "scientist", "r&d"], ["Literature review", "Study design advice", "Technical due diligence"], false, "professions"),
  specialty("agronomy-agricultural-consultant", "Agronomy & Agricultural Consultant", "consulting", "Agronomists and agricultural consultants listing lawful farm and crop advice.", ["agronomist", "agriculture consultant", "farm adviser"], ["Crop nutrition plan", "Soil test interpretation", "Farm systems advice"], false, "professions"),
  specialty("aviation-drone-specialist", "Aviation & Drone Specialist", "consulting", "Aviation and drone specialists listing lawful aerial and aviation services.", ["drone", "uav", "aviation", "rpas"], ["Drone survey", "Aerial inspection", "Aviation compliance advice"], true, "professions"),
  specialty("maritime-marine-surveyor", "Maritime & Marine Surveyor", "surveying", "Maritime and marine surveyors listing lawful vessel and marine inspections.", ["marine surveyor", "maritime survey"], ["Pre-purchase vessel survey", "Marine condition report", "Insurance survey"], true, "professions"),
  specialty("translation-interpreting", "Translation & Interpreting (24+ languages)", "consulting", "Translators and interpreters listing lawful language services across 24 or more languages.", ["translator", "interpreter", "translation", "auslan", "naati"], ["Document translation", "On-site interpreting", "Conference interpreting"], true, "professions"),
  specialty("hr-recruitment-specialist", "HR & Recruitment Specialist", "consulting", "HR and recruitment specialists listing lawful people and hiring support.", ["hr", "recruitment", "talent"], ["Recruitment campaign", "HR policy review", "Workplace investigation support"], false, "professions"),
  specialty("management-strategy-consultant", "Management & Strategy Consultant", "consulting", "Management and strategy consultants listing lawful organisational advice.", ["strategy consultant", "management consultant"], ["Strategy workshop", "Operating-model review", "Transformation advice"], false, "professions"),
  specialty("public-sector-government-tender-consultant", "Public Sector & Government Tender Consultant", "consulting", "Tender consultants listing lawful public-sector bid and procurement support.", ["tender writer", "government tender", "procurement"], ["Tender response", "Capability statement", "Bid review"], false, "professions"),
  specialty("registered-training-organisations", "Registered Training Organisations (RTOs / TAFE / Vocational Colleges)", "trade-education", "RTOs, TAFE, and vocational colleges listing lawful accredited training. Check the national register independently.", ["rto", "tafe", "vocational college", "training.gov"], ["Accredited short course", "Qualification delivery", "Workplace assessment"], true, "training"),
  specialty("apprenticeship-traineeship-providers", "Apprenticeship & Traineeship Providers", "trade-education", "Providers listing lawful apprenticeship and traineeship support.", ["apprenticeship provider", "traineeship", "gto"], ["Apprentice host support", "Traineeship enrolment", "Workplace mentoring"], true, "training"),
  specialty("whs-osha-workplace-safety-training", "WHS / OSHA & Workplace Safety Training", "workplace-training", "WHS, OSHA, and workplace safety trainers listing lawful safety courses.", ["whs", "osha", "workplace safety"], ["WHS induction", "OSHA awareness", "Supervisor safety course"], true, "training"),
  specialty("white-card-construction-induction", "White Card & Construction Induction Training", "workplace-training", "Providers listing lawful construction induction and White Card training.", ["white card", "construction induction", "cpccwhs"], ["White Card course", "Site induction training", "Construction safety card"], true, "training"),
  specialty("first-aid-cpr-training", "First Aid, CPR & Mental Health First Aid Training", "workplace-training", "First aid, CPR, and mental-health first-aid trainers listing lawful courses.", ["first aid", "cpr", "mental health first aid", "hltaid"], ["Provide first aid course", "CPR refresher", "Mental health first aid"], true, "training"),
  specialty("working-at-heights-confined-spaces", "Working at Heights & Confined Spaces Training", "workplace-training", "Trainers listing lawful working-at-heights and confined-space courses.", ["working at heights", "confined space", "ewp"], ["Heights safety course", "Confined space entry", "Harness training"], true, "training"),
  specialty("forklift-crane-rigging-high-risk", "Forklift, Crane, Rigging & High-Risk Work Licensing", "workplace-training", "Trainers listing lawful high-risk work licence courses.", ["forklift licence", "crane", "rigging", "dogging", "hrwl"], ["Forklift licence course", "Dogging and rigging", "Crane ticket training"], true, "training"),
  specialty("traffic-control-road-safety-training", "Traffic Control & Road Safety Training", "workplace-training", "Trainers listing lawful traffic-control and road-safety courses.", ["traffic control", "stop slow", "road safety"], ["Traffic controller course", "Implement traffic plan training", "Roadwork induction"], true, "training"),
  specialty("asbestos-awareness-hazardous-materials", "Asbestos Awareness & Hazardous Materials Training", "workplace-training", "Trainers listing lawful asbestos-awareness and hazardous-materials courses.", ["asbestos awareness", "hazmat training"], ["Asbestos awareness course", "Hazmat handling training", "Silica awareness"], true, "training"),
  specialty("clinical-nursing-medical-cpd", "Clinical, Nursing & Medical CPD Educators", "nurse-education", "Clinical, nursing, and medical CPD educators listing lawful continuing education.", ["cpd", "clinical educator", "medical education"], ["Nursing CPD workshop", "Medical grand-round teaching", "Clinical simulation"], true, "training"),
  specialty("university-tertiary-lecturers-tutors", "University & Tertiary Lecturers/Tutors", "teaching", "University and tertiary lecturers and tutors listing lawful higher-education teaching.", ["lecturer", "university tutor", "tertiary"], ["Undergraduate tutorial", "Guest lecture", "Thesis support"], true, "training"),
  specialty("k12-school-tutoring-exam-prep", "K–12 School Tutoring & Exam Prep", "tutoring", "School tutors listing lawful K–12 tutoring and exam preparation.", ["tutor", "k-12", "exam prep", "hsc", "gcse"], ["Year 10 maths tutoring", "Exam preparation", "Literacy support"], true, "training"),
  specialty("stem-tutors", "STEM (Maths, Physics, Chemistry, Biology) Tutors", "tutoring", "STEM tutors listing lawful maths and science tutoring.", ["maths tutor", "physics", "chemistry", "biology", "stem"], ["HSC chemistry tutoring", "University maths support", "Biology exam prep"], false, "training"),
  specialty("tesol-ielts-language-tutors", "TESOL, IELTS & Language Tutors", "english-teaching", "TESOL, IELTS, and language tutors listing lawful language teaching.", ["tesol", "ielts", "esl", "language tutor"], ["IELTS preparation", "Workplace English", "Conversation class"], true, "training"),
  specialty("coding-ai-cybersecurity-bootcamps", "Coding, AI & Cybersecurity Bootcamps", "other-training", "Coding, AI, and cybersecurity bootcamps listing lawful digital-skills training.", ["coding bootcamp", "ai course", "cybersecurity training"], ["Full-stack bootcamp", "Intro to AI workshop", "Cyber awareness course"], false, "training"),
  specialty("business-leadership-project-management-training", "Business, Leadership & Project Management Training", "other-training", "Business, leadership, and project-management trainers listing lawful professional development.", ["leadership training", "project management", "prince2", "pmp"], ["Leadership workshop", "PM fundamentals", "Team facilitation"], false, "training"),
  specialty("compliance-governance-risk-training", "Compliance, Governance & Risk Training", "workplace-training", "Compliance, governance, and risk trainers listing lawful professional courses.", ["compliance training", "governance", "risk management"], ["AML awareness", "Board governance workshop", "Risk induction"], false, "training"),
  specialty("driving-instructors-car-motorcycle", "Driving Instructors (Car & Motorcycle)", "other-training", "Licensed car and motorcycle driving instructors listing lawful lessons.", ["driving instructor", "motorcycle lesson", "learner driver"], ["Car driving lesson", "Motorcycle training", "Driving test preparation"], true, "training"),
  specialty("heavy-vehicle-commercial-licensing", "Heavy Vehicle & Commercial Licensing Instructors (HR/HC/MC)", "other-training", "Heavy-vehicle instructors listing lawful HR, HC, and MC licence training.", ["hr licence", "hc licence", "mc licence", "truck licence"], ["HR truck lesson", "HC combination training", "MC licence course"], true, "training"),
  specialty("marine-boat-skipper-licence", "Marine Boat & Skipper Licence Trainers", "other-training", "Marine trainers listing lawful boat and skipper licence courses.", ["boat licence", "skipper", "marine radio"], ["Boat licence course", "Skipper ticket", "Marine radio certificate"], true, "training"),
  specialty("aviation-flight-instructors", "Aviation Flight Instructors", "other-training", "Flight instructors listing lawful aviation training.", ["flight instructor", "cfi", "pilot training"], ["Trial flight lesson", "PPL training", "Flight review"], true, "training"),
  specialty("personal-trainers-sports-coaches", "Personal Trainers & Sports Coaches", "other-training", "Personal trainers and sports coaches listing lawful fitness and coaching.", ["personal trainer", "sports coach", "fitness"], ["PT session", "Team coaching", "Strength program"], true, "training"),
  specialty("martial-arts-self-defence", "Martial Arts & Self-Defence Instructors", "other-training", "Martial arts and self-defence instructors listing lawful classes.", ["martial arts", "self defence", "karate", "judo"], ["Beginner class", "Kids martial arts", "Self-defence workshop"], true, "training"),
  specialty("music-performing-visual-arts-teachers", "Music, Performing Arts & Visual Arts Teachers", "other-training", "Music, performing-arts, and visual-arts teachers listing lawful lessons.", ["music teacher", "drama", "art teacher", "piano"], ["Piano lesson", "Drama class", "Art workshop"], false, "training"),
  specialty("culinary-barista-hospitality-trainers", "Culinary, Barista & Hospitality Trainers", "other-training", "Culinary, barista, and hospitality trainers listing lawful skills courses.", ["barista course", "culinary", "rsa", "hospitality training"], ["Barista course", "Cookery class", "RSA hospitality training"], true, "training"),
  specialty("online-remote-corporate-training", "Online / Remote & On-Site Corporate Training Providers", "other-training", "Corporate trainers listing lawful online, remote, and on-site workplace training.", ["corporate training", "online training", "remote workshop"], ["On-site team workshop", "Remote webinar training", "Custom corporate course"], false, "training"),
];

export const SPECIALTIES: readonly Specialty[] = [...CORE_SPECIALTIES, ...WORLDWIDE_SPECIALTIES];

export const SPECIALTY_SLUGS = SPECIALTIES.map((item) => item.slug);

export const TRADE_LANDING_SLUGS = [...new Set([...SEO_TRADE_SLUGS, ...SPECIALTY_SLUGS])];

const SPECIALTY_BY_SLUG = new Map(SPECIALTIES.map((item) => [item.slug, item]));

export function specialtyBySlug(slug: string): Specialty | undefined {
  return SPECIALTY_BY_SLUG.get(slug);
}

export function isSpecialtySlug(value: string): boolean {
  return SPECIALTY_BY_SLUG.has(value);
}

export function specialtyLetter(name: string): string {
  const letter = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : "#";
}

export const SPECIALTY_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function specialtiesGroupedByLetter(items: readonly Specialty[] = SPECIALTIES): { letter: string; items: Specialty[] }[] {
  const groups = new Map<string, Specialty[]>();
  for (const item of [...items].sort((a, b) => a.name.localeCompare(b.name))) {
    const letter = specialtyLetter(item.name);
    const list = groups.get(letter) ?? [];
    list.push(item);
    groups.set(letter, list);
  }
  return [...groups.entries()].map(([letter, grouped]) => ({ letter, items: grouped }));
}

export function isSpecialtySector(value: string): value is SpecialtySector {
  return (SPECIALTY_SECTOR_IDS as readonly string[]).includes(value);
}

export function specialtiesForSector(
  sector: SpecialtySectorFilter,
  items: readonly Specialty[] = SPECIALTIES,
): Specialty[] {
  if (sector === "all") return [...items];
  return items.filter((item) => item.sector === sector);
}

export function searchSpecialties(
  query: string,
  items: readonly Specialty[] = SPECIALTIES,
  sector: SpecialtySectorFilter = "all",
): Specialty[] {
  const scoped = specialtiesForSector(sector, items);
  const needle = query.trim().toLowerCase();
  if (!needle) return scoped;
  return scoped.filter((item) => {
    const haystack = [
      item.name,
      item.slug,
      item.description,
      item.sector,
      tradeName(item.parentCategory),
      item.parentCategory,
      ...item.keywords,
      ...item.jobExamples,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function relatedSpecialties(specialtyItem: Specialty, limit = 8): Specialty[] {
  const sameParent = SPECIALTIES.filter(
    (item) => item.slug !== specialtyItem.slug && item.parentCategory === specialtyItem.parentCategory,
  );
  if (sameParent.length >= limit) return sameParent.slice(0, limit);
  const sameSector = SPECIALTIES.filter(
    (item) =>
      item.slug !== specialtyItem.slug &&
      item.sector === specialtyItem.sector &&
      item.parentCategory !== specialtyItem.parentCategory,
  );
  return [...sameParent, ...sameSector].slice(0, limit);
}

export function specialtiesGroupedBySector(
  items: readonly Specialty[] = SPECIALTIES,
): { sector: SpecialtySector; items: Specialty[] }[] {
  return SPECIALTY_SECTOR_IDS.map((sector) => ({
    sector,
    items: items.filter((item) => item.sector === sector),
  })).filter((group) => group.items.length > 0);
}

export function resolveTradeSelection(input: { trade?: string | null; specialty?: string | null }): {
  trade: TradeSlug | "";
  specialty: Specialty | null;
} {
  const specialtySlug = (input.specialty ?? "").trim();
  const tradeSlug = (input.trade ?? "").trim();
  const fromSpecialty = specialtySlug ? specialtyBySlug(specialtySlug) : undefined;
  if (fromSpecialty) return { trade: fromSpecialty.parentCategory, specialty: fromSpecialty };
  const specialtyFromTrade = tradeSlug ? specialtyBySlug(tradeSlug) : undefined;
  if (specialtyFromTrade) return { trade: specialtyFromTrade.parentCategory, specialty: specialtyFromTrade };
  if (tradeSlug && isTradeSlug(tradeSlug)) return { trade: tradeSlug, specialty: null };
  return { trade: "", specialty: null };
}

export function specialtyPath(slug: string): string {
  return seoTradePath(slug);
}

export function specialtyBrowsePath(item: Specialty): string {
  return `/tradies?trade=${item.parentCategory}`;
}

export function specialtyJobPath(item: Specialty): string {
  const params = new URLSearchParams({ trade: item.parentCategory, specialty: item.slug });
  return `/jobs/new?${params.toString()}`;
}

export function specialtyRegisterPath(item: Specialty): string {
  const params = new URLSearchParams({ role: "provider", trade: item.parentCategory, specialty: item.slug });
  return `/register?${params.toString()}`;
}

export function specialtyLandingTitle(item: Specialty): string {
  return `${item.name} jobs and providers`;
}

export function specialtyLandingDescription(item: Specialty): string {
  return truncateDescription(
    `${item.description} Parent category: ${tradeName(item.parentCategory)}. Uber Tradies is operated by ${OPERATOR.legalName} (ABN ${OPERATOR.abn}). Paid trade leads use 7-day unquoted-lead price decay. Job payments stay between the parties.`,
  );
}

export function specialtyLandingMetadata(item: Specialty) {
  return pageMetadata({
    title: specialtyLandingTitle(item),
    description: specialtyLandingDescription(item),
    path: specialtyPath(item.slug),
  });
}

export function specialtyLandingJsonLd(item: Specialty) {
  const path = specialtyPath(item.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "Service",
        "@id": `${absoluteUrl(path)}#service`,
        name: `${item.name} marketplace listing on Uber Tradies`,
        description: specialtyLandingDescription(item),
        url: absoluteUrl(path),
        serviceType: item.name,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: ["Worldwide", "Australia"],
        brand: "Uber Tradies",
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Trades", path: "/trades" },
        { name: item.name, path },
      ]),
    ],
  };
}

export function isExistingSeoTradeSlug(slug: string): boolean {
  return Boolean(seoTradeLanding(slug));
}

export function parentCategoryOptions(): { slug: TradeSlug; name: string }[] {
  return TRADES.map((item) => ({ slug: item.slug, name: item.name }));
}
