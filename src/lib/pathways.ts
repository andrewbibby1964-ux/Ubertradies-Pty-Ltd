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
    id: "australia-start",
    title: "Australian starting points",
    audience: "Workers, learners, independent businesses, employers and clients",
    summary:
      "National Australian starting points named on the public roadmap: workplace rights, apprenticeships, recognised training, licences and business registration. Users outside Australia should check the equivalent local regulator for the job location. These links are not applications, referrals or eligibility decisions.",
    links: [
      {
        label: "Fair Work Ombudsman",
        href: "https://www.fairwork.gov.au/",
        note: "National starting point for workplace rights, pay, awards, and worker classification. Classification depends on the facts.",
      },
      {
        label: "Fair Work Ombudsman — independent contractors",
        href: "https://www.fairwork.gov.au/find-help-for/independent-contractors",
        note: "Explains that employment and independent contracting have different rights and obligations. The actual relationship matters.",
      },
      {
        label: "Fair Work Ombudsman — sham contracting",
        href: "https://www.fairwork.gov.au/find-help-for/independent-contractors/sham-contracting",
        note: "Starting point if a worker may have been told they are a contractor when the real arrangement is employment.",
      },
      {
        label: "Australian Apprenticeships",
        href: "https://www.apprenticeships.gov.au/",
        note: "National starting point for apprenticeships and traineeships. It is not a vacancy, placement, or hiring decision.",
      },
      {
        label: "National Training Register — training.gov.au",
        href: "https://training.gov.au/",
        note: "Check the exact registered training organisation, qualification, and approved scope. A listing does not guarantee delivery or a place.",
      },
      {
        label: "business.gov.au — licences and permits",
        href: "https://business.gov.au/registrations/register-licences-and-permits",
        note: "Australian Government starting point for business licences and permits. Confirm with the responsible state, territory, or local authority.",
      },
      {
        label: "Australian Business Licence and Information Service",
        href: "https://ablis.business.gov.au/",
        note: "National discovery service for licences, approvals, and council requirements. Confirm with the responsible authority.",
      },
      {
        label: "business.gov.au — business starting points",
        href: "https://business.gov.au/",
        note: "Official starting points for structure, registration, tax, and operating a business. This is not tax, legal, or licensing advice.",
      },
      {
        label: "Ahpra — register of practitioners",
        href: "https://www.ahpra.gov.au/Registration/Registers-of-Practitioners.aspx",
        note: "Australian starting point for checking registered health practitioners, including nurses and doctors. A search is not an Ubertradies verification.",
      },
      {
        label: "Safe Work Australia",
        href: "https://www.safeworkaustralia.gov.au/",
        note: "National work health and safety starting point. State and territory regulators administer local duties.",
      },
    ],
  },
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
      "Employer-side starting points for workplace duties and, where relevant, visa work rights. Australian sources do not create a New Zealand hiring pathway. New Zealand workplace duties sit with WorkSafe New Zealand and the relevant occupational registers.",
    links: [
      {
        label: "SafeWork NSW",
        href: "https://www.safework.nsw.gov.au/",
        note: "Introduces NSW work health and safety duties. It is not an assessment of a specific worksite or a complete statement of employment obligations.",
      },
      {
        label: "VEVO for organisations — Home Affairs",
        href: "https://immi.homeaffairs.gov.au/visa-conditions-subsite/Pages/vevo-for-organisations.aspx",
        note: "Official organisation process for checking work rights of a visa holder where relevant. VEVO is limited to visa holders. It is not a universal work-rights check or an Ubertradies assessment.",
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
      {
        label: "WorkSafe New Zealand",
        href: "https://www.worksafe.govt.nz/",
        note: "New Zealand starting point for workplace health and safety duties. It is not an assessment of a specific worksite and not an Ubertradies employment decision.",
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
      "NSW workers compensation information, kept distinct from personal accident, income protection, public liability, and professional indemnity. Ubertradies does not recommend a policy or decide anyone’s coverage.",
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
    audience: "Australian and New Zealand trade and activity discovery",
    summary:
      "Official licence discovery for Australia and New Zealand. Australian sources start with national ABLIS and NSW registers from the first launch, then each state and territory regulator. New Zealand sources include Licensed Building Practitioners, the Electrical Workers Registration Board, the Plumbers, Gasfitters and Drainlayers Board, and WorkSafe New Zealand. These sources do not cover every profession, and a search is not a licence application, an eligibility decision, or an Ubertradies verification.",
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
        href: "https://www.bpc.vic.gov.au/",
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
        note: "Western Australian starting point for building and energy licensing information. It is not an Ubertradies verification.",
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
        note: "Northern Territory starting point for building practitioner registration. It is not a national licence and not an Ubertradies check.",
      },
      {
        label: "Licensed Building Practitioners — New Zealand",
        href: "https://www.lbp.govt.nz/",
        note: "New Zealand starting point for Licensed Building Practitioners. Restricted building work may need an LBP. A search is not a licence decision and not an Ubertradies verification.",
      },
      {
        label: "Find an LBP — public register",
        href: "https://www.lbp.govt.nz/for-homeowners/find-an-lbp/",
        note: "Consumer route to search the New Zealand LBP register. Confirm the licence class for the work. Electrical workers and many plumbers, gasfitters, and drainlayers use separate registers.",
      },
      {
        label: "Electrical Workers Registration Board",
        href: "https://www.ewrb.govt.nz/",
        note: "New Zealand starting point for electrical worker registration and practising licences. Confirm the worker’s current licence on the official register before prescribed electrical work starts.",
      },
      {
        label: "Electrical workers public register",
        href: "https://kete.mbie.govt.nz/ew/ewprsearch/",
        note: "Official search for New Zealand electrical worker registration and licence history. It is not an Ubertradies check.",
      },
      {
        label: "Plumbers, Gasfitters and Drainlayers Board",
        href: "https://www.pgdb.co.nz/",
        note: "New Zealand starting point for plumbing, gasfitting, and drainlaying registration. Confirm a current practising licence before restricted work begins.",
      },
      {
        label: "Search the PGDB register",
        href: "https://www.pgdb.co.nz/for-consumers/search-the-register",
        note: "Official New Zealand register search for plumbers, gasfitters, and drainlayers. A listing is not a licence check by Ubertradies.",
      },
      {
        label: "WorkSafe New Zealand",
        href: "https://www.worksafe.govt.nz/",
        note: "New Zealand workplace health and safety starting point, including energy safety guidance. It does not replace LBP, EWRB, or PGDB registration checks.",
      },
      {
        label: "Gas Safe Register",
        href: "https://www.gassaferegister.co.uk/",
        note: "United Kingdom starting point for gas work registration. Confirm the engineer's current Gas Safe registration before gas work starts. A search is not an Ubertradies verification.",
      },
      {
        label: "Competent person scheme — GOV.UK",
        href: "https://www.gov.uk/guidance/competent-person-scheme-current-schemes-and-how-schemes-are-authorised",
        note: "United Kingdom starting point for authorised competent person schemes used for some electrical, plumbing, and building work. Membership of a named scheme is not automatic government approval of every job.",
      },
      {
        label: "Health and Safety Executive",
        href: "https://www.hse.gov.uk/",
        note: "Great Britain starting point for workplace health and safety duties. Northern Ireland uses separate workplace safety arrangements. It is not an assessment of a specific worksite.",
      },
      {
        label: "CSCS",
        href: "https://www.cscs.uk.com/",
        note: "Construction Skills Certification Scheme starting point for site competence cards. A card is not a trade licence and not an Ubertradies check.",
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    audience: "NSW business assistance and regulated credit information",
    summary:
      "Government assistance indexes and consumer credit guidance. Ubertradies does not provide credit assistance, assess suitability, recommend a broker or product, or decide grant or loan eligibility.",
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
        note: "Australian Government funding guide. Eligibility is decided by the responsible program, not by Ubertradies.",
      },
    ],
  },
];
