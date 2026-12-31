export type CategoryPage = {
  slug: string;
  titleKey:
    | "categoryBuildingTitle"
    | "categoryPlumbingTitle"
    | "categoryElectricalTitle"
    | "categoryLandscapingTitle"
    | "categoryAutomotiveTitle"
    | "categoryProfessionalTitle"
    | "categoryPersonalTitle";
  descriptionKey:
    | "categoryBuildingBody"
    | "categoryPlumbingBody"
    | "categoryElectricalBody"
    | "categoryLandscapingBody"
    | "categoryAutomotiveBody"
    | "categoryProfessionalBody"
    | "categoryPersonalBody";
  trades: readonly string[];
  jobTrade: string;
  englishTitle: string;
};

export const CATEGORY_PAGES: readonly CategoryPage[] = [
  {
    slug: "building",
    titleKey: "categoryBuildingTitle",
    descriptionKey: "categoryBuildingBody",
    trades: ["building", "carpentry"],
    jobTrade: "building",
    englishTitle: "Building",
  },
  {
    slug: "plumbing",
    titleKey: "categoryPlumbingTitle",
    descriptionKey: "categoryPlumbingBody",
    trades: ["plumbing"],
    jobTrade: "plumbing",
    englishTitle: "Plumbing",
  },
  {
    slug: "electrical",
    titleKey: "categoryElectricalTitle",
    descriptionKey: "categoryElectricalBody",
    trades: ["electrical", "solar"],
    jobTrade: "electrical",
    englishTitle: "Electrical",
  },
  {
    slug: "landscaping",
    titleKey: "categoryLandscapingTitle",
    descriptionKey: "categoryLandscapingBody",
    trades: ["landscaping-pools"],
    jobTrade: "landscaping-pools",
    englishTitle: "Landscaping",
  },
  {
    slug: "automotive",
    titleKey: "categoryAutomotiveTitle",
    descriptionKey: "categoryAutomotiveBody",
    trades: ["mechanics"],
    jobTrade: "mechanics",
    englishTitle: "Automotive",
  },
  {
    slug: "professional-services",
    titleKey: "categoryProfessionalTitle",
    descriptionKey: "categoryProfessionalBody",
    trades: ["accounting", "consulting", "legal-services"],
    jobTrade: "legal-services",
    englishTitle: "Professional services",
  },
  {
    slug: "personal-services",
    titleKey: "categoryPersonalTitle",
    descriptionKey: "categoryPersonalBody",
    trades: ["cleaning", "other-skill", "landscaping-pools"],
    jobTrade: "cleaning",
    englishTitle: "Personal services",
  },
];

export function categoryPage(slug: string): CategoryPage | undefined {
  return CATEGORY_PAGES.find((item) => item.slug === slug);
}

export function categoryPagePath(slug: string): string {
  return `/categories/${slug}`;
}
