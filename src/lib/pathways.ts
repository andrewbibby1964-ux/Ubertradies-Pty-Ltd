export type PathwayLink = {
  label: string;
  href: string;
  note: string;
};

export type Pathway = {
  id: string;
  title: string;
  audience: string;
  summary: string;
  links: PathwayLink[];
};

export const PATHWAYS: Pathway[] = [
  {
    id: "work",
    title: "Work",
    audience: "Job seekers, apprentices and trainees",
    summary:
      "Starting points for people looking for work or exploring an apprenticeship or traineeship in Australia. NSW links remain from the first launch. Search results are not a vacancy, placement, or hiring decision.",
    links: [
      {
        label: "Find a job — Workforce Australia",
        href: "https://www.workforceaustralia.gov.au/individuals/jobs/search",
        note: "Australian Government job search. Results can be filtered by location across states and territories. A listing is not a guarantee of a vacancy, suitability, or hiring.",
      },
      {
        label: "Australian Apprenticeships",
        href: "https://www.apprenticeships.gov.au/",
        note: "National starting point for apprenticeships and traineeships. It is not a vacancy, placement, or hiring decision, and state rules still apply.",
      },
      {
        label: "Apprentices and trainees — NSW Government",
        href: "https://www.nsw.gov.au/education-and-training/apprentices-and-trainees",
        note: "NSW Department of Education, Training Services starting point. It is not a vacancy board or a placement decision.",
      },
      {
        label: "Apprenticeship and Traineeship Search — NSW Training Services",
        href: "https://online.training.nsw.gov.au/vtu/vto/vtoEnquiry.do?command=goToVTOSearch",
        note: "Searches NSW apprenticeship and traineeship categories and qualifications. Results are not job vacancies or contract-eligibility decisions.",
      },
      {
        label: "SafeWork NSW",
        href: "https://www.safework.nsw.gov.au/",
        note: "NSW workplace health and safety information, including worker rights and responsibilities. It does not decide a particular incident or replace Fair Work guidance.",
      },
    ],
  },
  {
    id: "workers",
    title: "Workers",
    audience: "Clients and employers hiring workers",
    summary:
      "Employer-side starting points for workplace duties and, where relevant, visa work rights. These Australian sources do not create a hiring pathway in another country.",
    links: [
      {
        label: "SafeWork NSW",
        href: "https://www.safework.nsw.gov.au/",
        note: "Introduces NSW work health and safety duties. It is not an assessment of a specific worksite or a complete statement of employment obligations.",
      },
      {
        label: "VEVO for organisations — Home Affairs",
        href: "https://immi.homeaffairs.gov.au/visa-conditions-subsite/Pages/vevo-for-organisations.aspx",
        note: "Official organisation process for checking work rights of a visa holder where relevant. VEVO is limited to visa holders. It is not a universal work-rights check or an Uber Tradies assessment.",
      },
      {
        label: "Hiring someone in Australia — Home Affairs",
        href: "https://immi.homeaffairs.gov.au/visas/employing-and-sponsoring-someone/hire-someone-in-australia",
        note: "National starting point on who can legally work in Australia. Work rights remain fact- and authority-dependent.",
      },
      {
        label: "Fair Work Ombudsman",
        href: "https://www.fairwork.gov.au/",
        note: "National starting point for workplace rights, pay, and worker classification. Classification and award coverage depend on the facts.",
      },
      {
        label: "Australian Taxation Office",
        href: "https://www.ato.gov.au/",
        note: "National starting point for tax and superannuation information. This is not tax advice.",
      },
      {
        label: "Safe Work Australia",
        href: "https://www.safeworkaustralia.gov.au/",
        note: "National work health and safety starting point. State duties in NSW are administered with SafeWork NSW.",
      },
    ],
  },
  {
    id: "training",
    title: "Training",
    audience: "Vocational education and apprenticeships",
    summary:
      "National and NSW training indexes. A course or provider listing does not mean a place is offered in a particular city, that fees or funding apply, or that the course meets every licence or employer requirement.",
    links: [
      {
        label: "Skills NSW — NSW Department of Education",
        href: "https://education.nsw.gov.au/skills-nsw",
        note: "NSW course and provider information, including suburb and postcode search on the Skills NSW course finder. Confirm availability, fees, and eligibility with the provider.",
      },
      {
        label: "Skills NSW course finder",
        href: "https://skills.education.nsw.gov.au/",
        note: "Search courses, providers, location, and delivery mode. Search results are not a place or funding guarantee.",
      },
      {
        label: "How to enrol — Skills NSW",
        href: "https://education.nsw.gov.au/skills-nsw/students-and-job-seekers/how-to-enrol",
        note: "Starting guidance on course search, Unique Student Identifier, fees, and recognition of prior learning. A page date does not mean a Sydney course was checked.",
      },
      {
        label: "Apprenticeship and Traineeship Search — NSW Training Services",
        href: "https://online.training.nsw.gov.au/vtu/vto/vtoEnquiry.do?command=goToVTOSearch",
        note: "Search NSW apprenticeship and traineeship qualifications and related provider information. It is not a complete directory of every VET course.",
      },
      {
        label: "National Training Register — training.gov.au",
        href: "https://training.gov.au/",
        note: "Check the exact registered training organisation, qualification, and approved scope. A listing does not guarantee Sydney delivery.",
      },
    ],
  },
  {
    id: "insurance",
    title: "Insurance",
    audience: "Worker and employer information",
    summary:
      "NSW workers compensation information, kept distinct from personal accident, income protection, public liability, and professional indemnity. Uber Tradies does not recommend a policy or decide anyone’s coverage.",
    links: [
      {
        label: "How to get workers compensation insurance — SIRA",
        href: "https://www.sira.nsw.gov.au/workers-compensation/how-to-get-workers-compensation-insurance",
        note: "State Insurance Regulatory Authority explanation of the NSW scheme. Check current SIRA information and policy terms. This is not a decision that a hirer is an employer or that cover applies.",
      },
      {
        label: "Do I need workers compensation insurance? — icare",
        href: "https://www.icare.nsw.gov.au/workers-compensation/employers/who-needs-a-policy",
        note: "Employer-facing scheme context, including examples of exemptions. Examples are not a case-specific coverage or legal decision.",
      },
      {
        label: "List of workers compensation insurers — SIRA",
        href: "https://www.sira.nsw.gov.au/workers-compensation/list-of-workers-compensation-insurers",
        note: "Official NSW scheme insurer list. It is not a directory of all brokers and not a suitability recommendation.",
      },
      {
        label: "Search ASIC registers",
        href: "https://asic.gov.au/online-services/search-asic-s-registers/",
        note: "National professional-register search. A register entry is not an insurance recommendation.",
      },
    ],
  },
  {
    id: "licensing",
    title: "Licensing",
    audience: "Australian trade and activity discovery",
    summary:
      "Official licence discovery, starting with national ABLIS and NSW registers from the first launch. Each state and territory has its own regulator. These sources do not cover every profession, and a search is not a licence application or an eligibility decision.",
    links: [
      {
        label: "Building, trade and specialist licences and registrations — NSW Government",
        href: "https://www.nsw.gov.au/business-and-economy/licences-and-credentials/building-and-trade-licences-and-registrations",
        note: "Building Commission NSW overview for listed categories, applications, and checks. It is not a full guide to every profession.",
      },
      {
        label: "Contractor and tradespeople — Verify NSW",
        href: "https://verify.licence.nsw.gov.au/home/trades",
        note: "Search current and historical NSW contractor licences, qualified supervisor certificates, and tradesperson certificates. The register may not show every licence, complaint, or investigation.",
      },
      {
        label: "Check a builder or tradesperson licence — Service NSW",
        href: "https://www.service.nsw.gov.au/transaction/check-a-builder-or-tradesperson-licence",
        note: "Consumer route to check specified NSW building and trade licences. It is a search, not a licence application or legal determination.",
      },
      {
        label: "Australian Business Licence and Information Service",
        href: "https://ablis.business.gov.au/",
        note: "National discovery service for licences, approvals, and council requirements across Australian states and territories. Confirm with the responsible state, territory, or local authority.",
      },
      {
        label: "Building and Plumbing Commission — Victoria",
        href: "https://www.vba.vic.gov.au/",
        note: "Victorian starting point for building and plumbing practitioner information. The Victorian Building Authority now trades as the Building and Plumbing Commission. A search is not a licence decision.",
      },
      {
        label: "Queensland Building and Construction Commission",
        href: "https://www.qbcc.qld.gov.au/",
        note: "Queensland starting point for building and trade licence information. Confirm current requirements with QBCC.",
      },
      {
        label: "Building and Energy licence search — Western Australia",
        href: "https://www.wa.gov.au/organisation/building-and-energy/building-and-energy-licence-and-registration-search",
        note: "Western Australian starting point for building and energy licensing information. It is not an Uber Tradies verification.",
      },
      {
        label: "Consumer and Business Services — South Australia",
        href: "https://www.cbs.sa.gov.au/",
        note: "South Australian starting point for occupational licensing information. Confirm the responsible register before work starts.",
      },
      {
        label: "Consumer, Building and Occupational Services — Tasmania",
        href: "https://www.cbos.tas.gov.au/",
        note: "Tasmanian starting point for occupational licensing information. A listing is not a licence check.",
      },
      {
        label: "Access Canberra",
        href: "https://www.accesscanberra.act.gov.au/",
        note: "ACT starting point for construction and occupational licence information. Confirm with the responsible ACT authority.",
      },
      {
        label: "Building Practitioners Board — Northern Territory",
        href: "https://bpb.nt.gov.au/",
        note: "Northern Territory starting point for building practitioner registration. It is not a national licence and not an Uber Tradies check.",
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    audience: "NSW business assistance and regulated credit information",
    summary:
      "Government assistance indexes and consumer credit guidance. Uber Tradies does not provide credit assistance, assess suitability, recommend a broker or product, or decide grant or loan eligibility.",
    links: [
      {
        label: "Business grants, voucher programs and financial assistance — Service NSW",
        href: "https://www.service.nsw.gov.au/services/business-industries-and-employment/business-grants",
        note: "Gateway to state and Australian Government assistance information. Programs can be time-limited. A listing is not an entitlement.",
      },
      {
        label: "Using a mortgage broker — Moneysmart",
        href: "https://moneysmart.gov.au/home-loans/using-a-mortgage-broker",
        note: "ASIC consumer guidance limited to home-loan brokers. It is not a guide to all business finance and not a recommendation.",
      },
      {
        label: "Search ASIC registers",
        href: "https://asic.gov.au/online-services/search-asic-s-registers/",
        note: "National starting point for credit and professional registers. Registration is not a product recommendation.",
      },
      {
        label: "Grants and programs — business.gov.au",
        href: "https://business.gov.au/grants-and-programs",
        note: "Australian Government funding guide. Eligibility is decided by the responsible program, not by Uber Tradies.",
      },
    ],
  },
];
