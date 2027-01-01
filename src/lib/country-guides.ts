export type CountryGuide = {
  slug: "australia" | "new-zealand" | "united-kingdom" | "united-states" | "canada" | "singapore";
  name: string;
  currency: string;
  tradeCategories: string;
  intro: string;
  licensing: string;
  privacy: string;
  commonWork: string;
  posting: string;
  links: { label: string; href: string }[];
};

export const COUNTRY_GUIDES: readonly CountryGuide[] = [
  {
    slug: "australia",
    name: "Australia",
    currency: "AUD",
    tradeCategories: "Plumbing, electrical, building, carpentry, painting, landscaping, and other lawful trades and professional services.",
    intro:
      "Uber Tradies started in Australia. Customers can post a job for Australian suburbs, cities, and regions. Providers can view and quote. Quotes use Australian dollars unless the job is listed in another currency.",
    licensing:
      "Australian trade licensing is state and territory based. Check the official register for the job location. Uber Tradies does not verify those registers automatically.",
    privacy:
      "Australian customers can read the privacy policy and consumer information on this site. Contact details stay hidden until a contact request is entitled.",
    commonWork:
      "Common requests include plumbing, electrical faults, building and renovation work, painting, and landscaping.",
    posting:
      "Post a job with the suburb or postcode, a short description, and timing. Customers can post a job for free.",
    links: [
      { label: "ABN Lookup", href: "https://abr.business.gov.au/" },
      { label: "NSW Fair Trading", href: "https://www.nsw.gov.au/departments-and-agencies/fair-trading" },
    ],
  },
  {
    slug: "new-zealand",
    name: "New Zealand",
    currency: "NZD",
    tradeCategories: "Building, electrical, plumbing, gasfitting, and other lawful local work.",
    intro:
      "Uber Tradies is open for lawful work in New Zealand. Customers can post a job for Auckland, Wellington, Christchurch, Hamilton, Tauranga, Dunedin, Queenstown, or Wider New Zealand. Providers in New Zealand or another country can view and quote. Quotes use the job currency.",
    licensing:
      "New Zealand licensing stays with the responsible authority. Check Licensed Building Practitioners for restricted building work, the Electrical Workers Registration Board for electrical work, the Plumbers, Gasfitters and Drainlayers Board for plumbing and gasfitting, and WorkSafe New Zealand for workplace safety. Uber Tradies does not verify those registers automatically.",
    privacy:
      "New Zealand customers should read the privacy policy and check consumer rights for the job location. Uber Tradies does not claim a New Zealand office.",
    commonWork:
      "Common requests include plumbing and hot water, electrical faults, building and renovation work, roofing after weather, and painting. Confirm the licence class for the job location before work starts.",
    posting:
      "Post a job with the New Zealand suburb or city, a short description, and timing. Providers can quote after they are entitled to the lead. Job payments stay between the parties.",
    links: [
      { label: "Licensed Building Practitioners", href: "https://www.lbp.govt.nz/" },
      { label: "Electrical Workers Registration Board", href: "https://www.ewrb.govt.nz/" },
      { label: "Plumbers, Gasfitters and Drainlayers Board", href: "https://www.pgdb.co.nz/" },
      { label: "WorkSafe New Zealand", href: "https://www.worksafe.govt.nz/" },
    ],
  },
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    currency: "GBP",
    tradeCategories: "Plumbing, electrical, gas, building, carpentry, and painting.",
    intro:
      "Uber Tradies is open for lawful work in the United Kingdom, including London, Manchester, Birmingham, and Wider United Kingdom. Anyone can post a job. Providers can view and quote. The operator remains UBERTRADIES PTY LTD in Australia and does not claim a UK office.",
    licensing:
      "UK rules differ by nation and trade. Electrical work is commonly checked against competent-person schemes and local building control. Gas work needs a Gas Safe registered engineer. Building work can need building regulations approval. Check the relevant official register for the job location. Uber Tradies does not verify those registers automatically.",
    privacy:
      "UK customers should read the privacy policy and local consumer guidance. Uber Tradies does not claim a UK office or an established UK provider network.",
    commonWork:
      "Common requests include plumbing and heating, electrical faults, carpentry, painting, roofing, and renovation work in houses and flats.",
    posting:
      "Post a job with the UK town or city, a short description, and timing. Compare quotes, then agree scope and payment directly with the provider.",
    links: [
      { label: "Gas Safe Register", href: "https://www.gassaferegister.co.uk/" },
      { label: "Electrical Competent Person schemes", href: "https://www.gov.uk/guidance/competent-person-scheme-current-schemes-and-how-schemes-are-authorised" },
      { label: "Building regulations approval", href: "https://www.gov.uk/building-regulations-approval" },
    ],
  },
  {
    slug: "united-states",
    name: "United States",
    currency: "USD",
    tradeCategories: "Plumbing, electrical, HVAC, carpentry, painting, and general contracting.",
    intro:
      "Uber Tradies is open for lawful work in the United States, including New York, Los Angeles, and Wider United States. Customers can post a job from any listed US market. Providers can view and quote. Licensing is state and local, not national.",
    licensing:
      "US trade licensing is set by the state, county, or city. Electrical, plumbing, HVAC, and contracting often need a local licence. Ask for the licence number and check the official register for that state or city. Uber Tradies does not verify those registers automatically.",
    privacy:
      "US customers should read the privacy policy and the consumer rules for the state or city of the job. Uber Tradies does not claim an established US provider network.",
    commonWork:
      "Common requests include plumbing, electrical, HVAC, carpentry, painting, and general contracting. Confirm local permit and licence rules before work starts.",
    posting:
      "Post a job with the US city, a short description, and timing. Job payments stay between the customer and the provider.",
    links: [
      { label: "USA.gov — state and local government", href: "https://www.usa.gov/state-governments" },
      { label: "CareerOneStop license finder", href: "https://www.careeronestop.org/Toolkit/Training/find-licenses.aspx" },
    ],
  },
  {
    slug: "canada",
    name: "Canada",
    currency: "CAD",
    tradeCategories: "Electrical, plumbing, gas, building, HVAC, carpentry, and painting.",
    intro:
      "Uber Tradies is open for lawful work in Canada, including Toronto, Vancouver, and Wider Canada. Customers can post a job. Providers can view and quote. Trade rules are provincial or territorial.",
    licensing:
      "Canadian licensing is provincial or territorial. Electrical, plumbing, gas, and building work often need a provincial certificate or municipal permit. Check the official register for the province or territory of the job. Uber Tradies does not verify those registers automatically.",
    privacy:
      "Canadian customers should read the privacy policy and provincial consumer guidance. Uber Tradies does not claim an established Canadian provider network.",
    commonWork:
      "Common requests include plumbing, electrical, HVAC, carpentry, painting, and renovation work in houses and apartments.",
    posting:
      "Post a job with the Canadian city, a short description, and timing. Agree scope and payment directly with the provider.",
    links: [
      { label: "Canada.ca — skilled trades", href: "https://www.canada.ca/en/employment-social-development/programs/skilled-trades-apprenticeships.html" },
      { label: "Provincial and territorial governments", href: "https://www.canada.ca/en/intergovernmental-affairs/services/provinces-territories.html" },
    ],
  },
  {
    slug: "singapore",
    name: "Singapore",
    currency: "SGD",
    tradeCategories: "Electrical, plumbing, air-conditioning, renovation, painting, and handyman work.",
    intro:
      "Uber Tradies is open for lawful work in Singapore. Customers can post a job for the Singapore market. Providers in Singapore or another country can view and quote. Quotes use the job currency shown for Singapore. Platform fees stay in the existing Stripe checkout and are converted from AUD. A Singapore dollar display is not a separate charged currency.",
    licensing:
      "Singapore trade and building rules sit with the responsible agencies. Electrical work is commonly checked through the Energy Market Authority licensed electrical worker register. Plumbing and sanitary work can need a PUB licensed plumber. Building work can need BCA requirements. Check the official register for the job. Uber Tradies does not verify those registers automatically.",
    privacy:
      "Singapore customers should read the privacy policy and local consumer guidance. Uber Tradies does not claim an established Singapore provider network.",
    commonWork:
      "Common requests include plumbing, electrical faults, air-conditioning, renovation, painting, and handyman work in HDB flats, condominiums, and commercial premises.",
    posting:
      "Post a job with the Singapore area, a short description, and timing. Providers can quote after they are entitled to the lead. Job payments stay between the parties.",
    links: [
      { label: "EMA licensed electrical workers", href: "https://www.ema.gov.sg/" },
      { label: "PUB licensed plumbers", href: "https://www.pub.gov.sg/" },
      { label: "Building and Construction Authority", href: "https://www.bca.gov.sg/" },
    ],
  },
];

export function countryGuide(slug: string): CountryGuide | undefined {
  return COUNTRY_GUIDES.find((item) => item.slug === slug);
}
