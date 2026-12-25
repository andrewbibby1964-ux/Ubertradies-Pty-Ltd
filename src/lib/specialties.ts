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

export type Specialty = {
  slug: string;
  name: string;
  parentCategory: TradeSlug;
  description: string;
  keywords: readonly string[];
  jobExamples: readonly string[];
  licenceReminder: boolean;
};

function specialty(
  slug: string,
  name: string,
  parentCategory: TradeSlug,
  description: string,
  keywords: readonly string[],
  jobExamples: readonly string[],
  licenceReminder: boolean,
): Specialty {
  return { slug, name, parentCategory, description, keywords, jobExamples, licenceReminder };
}

export const SPECIALTIES: readonly Specialty[] = [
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

export const SPECIALTY_LETTERS = [...new Set(SPECIALTIES.map((item) => specialtyLetter(item.name)))].sort();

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

export function searchSpecialties(query: string, items: readonly Specialty[] = SPECIALTIES): Specialty[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...items];
  return items.filter((item) => {
    const haystack = [
      item.name,
      item.slug,
      item.description,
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
  return SPECIALTIES.filter(
    (item) => item.slug !== specialtyItem.slug && item.parentCategory === specialtyItem.parentCategory,
  ).slice(0, limit);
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
