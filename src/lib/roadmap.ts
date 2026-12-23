export type OccupationFamily = {
  id: string;
  title: string;
  examples: string;
  checks: string;
  trades: readonly string[];
};

export const OCCUPATION_FAMILIES: readonly OccupationFamily[] = [
  {
    id: "construction",
    title: "Construction, trades & home services",
    examples: "Builders, electricians, plumbers, landscapers, pool specialists, repair and maintenance businesses.",
    checks:
      "Licence, registration, insurance, permit, safety, supervision and contract requirements must be checked for the exact work and location.",
    trades: [
      "electrical",
      "plumbing",
      "carpentry",
      "hvac",
      "building",
      "roofing",
      "painting",
      "solar",
      "landscaping-pools",
      "mechanics",
      "welding",
    ],
  },
  {
    id: "engineering",
    title: "Engineering, architecture & design",
    examples: "Engineers, architects, building designers, surveyors, drafting and technical consultants.",
    checks:
      "Professional registration, protected titles, competence, design responsibility, conflicts, insurance and jurisdiction-specific building rules require separate review.",
    trades: ["engineering", "architecture-design", "surveying", "civil"],
  },
  {
    id: "technology",
    title: "Technology, cyber & computer repairs",
    examples: "Computer repairers, IT support, software specialists, network technicians, cybersecurity providers.",
    checks:
      "Device access, data security, privacy, credentials, backups, intellectual property, remote access, cyber risk and professional scope need controlled workflows.",
    trades: ["it-technology"],
  },
  {
    id: "logistics",
    title: "Labour, logistics & operations",
    examples: "Labourers, warehouse workers, drivers, machine operators, security and site-support workers.",
    checks:
      "Employment, labour hire and genuine independent contracting stay distinct. Role-specific licences, tickets, fatigue, safety and insurance controls still apply.",
    trades: ["general-labour", "transport-logistics", "civil"],
  },
  {
    id: "apprenticeships",
    title: "Apprentices, trainees & entry pathways",
    examples: "School leavers, mature-age apprentices, trainees, career changers, people seeking supervised entry-level work.",
    checks:
      "A real apprenticeship or traineeship is paid employment with structured training. Employer identity, training contracts, supervision, pay, safety and child protections must be evidenced.",
    trades: ["apprentices", "trade-education", "workplace-training", "other-training"],
  },
  {
    id: "business",
    title: "Business & professional services",
    examples: "Accountants, lawyers, solicitors, consultants, project managers, bookkeepers and advisers.",
    checks:
      "Professional authority, referral, conflicts, confidentiality, advice, client-money, complaints and insurance rules differ by profession and must remain separate.",
    trades: [
      "legal-services",
      "accounting",
      "consulting",
      "insurance-broking",
      "insurer",
      "money-broking",
      "lending",
      "financial-services",
    ],
  },
  {
    id: "health",
    title: "Health, care & education",
    examples:
      "Registered nurses, enrolled nurses, nurse practitioners, student nurses, nurse educators, doctors, teachers, tutors and VET trainers.",
    checks:
      "Registration, screening, safeguarding, health and child-data privacy, incident response, clinical or educational boundaries and emergency pathways require specialist checks. A student is not a registered nurse, and tutoring is not automatically registered teaching.",
    trades: [
      "nursing",
      "medicine",
      "allied-health",
      "care-support",
      "ndis-support",
      "ndis-coordination",
      "ndis-plan-management",
      "ndis-allied-health",
      "teaching",
      "tutoring",
      "nurse-education",
      "english-teaching",
    ],
  },
  {
    id: "creative",
    title: "Creative, media & administration",
    examples: "Designers, writers, photographers, administrators and virtual assistants.",
    checks:
      "Copyright, portfolio permission, confidentiality, media liability, worker status, accessibility and truthful advertising controls must be settled.",
    trades: ["creative-media"],
  },
  {
    id: "hospitality",
    title: "Hospitality, retail & personal services",
    examples: "Hospitality workers, retail teams, cleaners, beauty and personal-service businesses, event workers.",
    checks:
      "Employment status, awards, young-worker rules, hygiene, licensing, food safety, responsible service, public liability and local approvals may apply.",
    trades: ["hospitality", "cleaning", "other-skill", "other-business"],
  },
] as const;

export type SkillStage = {
  id: string;
  title: string;
  summary: string;
  nextStep: string;
};

export const SKILL_STAGES: readonly SkillStage[] = [
  {
    id: "exploring",
    title: "Exploring a direction",
    summary: "A person is comparing occupations, tasks, entry requirements and realistic pathways without claiming current competence.",
    nextStep: "Use official career, training and licensing information before choosing a course, employer or business path.",
  },
  {
    id: "entry",
    title: "Entry-level or not yet qualified",
    summary: "A person may have useful ability but no verified qualification, licence or independent scope for restricted work.",
    nextStep: "Identify lawful entry-level tasks, supervision needs, safety induction and an appropriate training or apprenticeship path.",
  },
  {
    id: "supervised",
    title: "Supervised learner",
    summary: "A person is developing skills only within a defined, supervised and risk-appropriate setting.",
    nextStep: "Record the supervisor, task scope, competence assessment, training plan and escalation conditions before work.",
  },
  {
    id: "apprentice",
    title: "Apprentice or trainee",
    summary: "A person combines paid work, structured training and formal progression under the applicable employment and training system.",
    nextStep: "Use an official apprenticeship support pathway, employer, training provider and jurisdiction-specific supervision rules.",
  },
  {
    id: "experienced",
    title: "Experienced but not formally recognised",
    summary: "A person has experience that may be relevant but has not been assessed as a current qualification, licence or registration.",
    nextStep: "Ask a legitimate registered training organisation or relevant authority about evidence assessment, recognition and gap training.",
  },
  {
    id: "qualified",
    title: "Qualified worker",
    summary: "A person has a qualification, but task scope may still depend on licences, registrations, permits, supervision or employer systems.",
    nextStep: "Confirm the qualification, current scope, jurisdiction and any separate licence, safety, insurance or professional requirements.",
  },
  {
    id: "licensed",
    title: "Licensed or registered professional",
    summary: "A person has a relevant licence or professional registration whose class, conditions, jurisdiction and currency still matter.",
    nextStep: "Check the correct official register, authorised scope, conditions, expiry and any insurance or continuing obligations.",
  },
  {
    id: "independent",
    title: "Preparing an independent business",
    summary: "A person is considering a genuine business with its own structure, registrations, pricing, records, safety, insurance and obligations.",
    nextStep: "Prepare the business model and obtain role-appropriate legal, tax, insurance, licensing and safety advice before trading.",
  },
] as const;

export const INDEPENDENT_WORK_POINTS = [
  {
    title: "No false independence",
    body: "No one should be pressured into an arrangement that removes rights, safety or a fair chance to learn. The actual work and relationship determine the applicable responsibilities.",
  },
  {
    title: "Choose a path",
    body: "Meaningful work can begin with exploration, employment, an apprenticeship, supervised learning or independent business. The suitable path depends on the person, the work and the law.",
  },
  {
    title: "Learn safely, with real support",
    body: "Developing skills need an appropriate task scope, competent supervision, lawful training and the real protections that apply. A learner is not a substitute for an authorised worker.",
  },
  {
    title: "Use the real working arrangement",
    body: "Employment and independent contracting are different. Labels, invoices or an ABN cannot be used to avoid the responsibilities, pay or protections that follow the real relationship.",
  },
  {
    title: "Build independence when it is genuine",
    body: "Running a business can be a positive goal when it is chosen, lawful and properly prepared. An ABN, invoice or business label does not remove employment, safety, licence, tax or consumer obligations.",
  },
] as const;

export type StartingPoint = {
  id: string;
  step: string;
  title: string;
  prompt: string;
  heading: string;
  body: string;
  links: readonly { href: string; label: string }[];
};

export const STARTING_POINTS: readonly StartingPoint[] = [
  {
    id: "explore",
    step: "01",
    title: "Explore options",
    prompt: "I want to see the kinds of work Uber Tradies lists.",
    heading: "I am exploring what I could do",
    body: "See the full range of trade, profession, technology, labour and support work families, then browse live worldwide listings. A category is a discovery aid, not proof of permission to perform regulated work.",
    links: [
      { href: "/categories", label: "Explore occupation families" },
      { href: "/tradies", label: "Browse live providers" },
    ],
  },
  {
    id: "skills",
    step: "02",
    title: "Build first skills",
    prompt: "I am starting out and want to understand lawful skill progression.",
    heading: "I am building my first skills",
    body: "Start honestly with the skills you have, then see lawful next steps for learning, supervision and progression. Interest and early ability are a beginning, not a qualification, licence or promise of work.",
    links: [
      { href: "/readiness#skill-stages", label: "See skill stages" },
      { href: "/pathways", label: "Official training sources" },
    ],
  },
  {
    id: "learn",
    step: "03",
    title: "Learn / train",
    prompt: "I am looking for information about learning, supervision or qualifications.",
    heading: "I am learning or training",
    body: "Find the information path for supervised learning, apprenticeships, skills recognition, qualifications and licences. Uber Tradies does not enrol, refer, place or supervise anyone.",
    links: [
      { href: "/pathways#training", label: "Find a pathway" },
      { href: "/tradies?trade=nurse-education", label: "Browse educators and trainers" },
    ],
  },
  {
    id: "independent",
    step: "04",
    title: "Prepare to work independently",
    prompt: "I work for myself or want to understand genuine independent work.",
    heading: "I work for myself or want to prepare",
    body: "Genuine independent work requires a real choice, the right scope and proper preparation. Providers keep control of their business arrangements and pricing. Uber Tradies does not employ people.",
    links: [
      { href: "/readiness#independent-work", label: "Understand work choices" },
      { href: "/register?role=provider", label: "List a skill or business" },
    ],
  },
  {
    id: "opportunity",
    step: "05",
    title: "Create safe opportunity",
    prompt: "I hire, employ, supervise or create opportunities for other people.",
    heading: "I hire, employ or create opportunities",
    body: "Use the safety guide for honest opportunity information, worker protections and scam stop signs. Clients, employers and government buyers must independently verify licences and credentials.",
    links: [
      { href: "/safety", label: "Open the safety guide" },
      { href: "/#customer-information", label: "Open the customer information form" },
    ],
  },
  {
    id: "project",
    step: "06",
    title: "Plan project team",
    prompt: "I need to understand the roles and checks involved in a project team.",
    heading: "I lead or assemble a project team",
    body: "See the separate roles, accountability boundaries and evidence checks a complete project team needs. Uber Tradies does not assemble a team, allocate legal duties or authorise work.",
    links: [
      { href: "/readiness#project-teams", label: "Explore project teams" },
      { href: "/jobs/new", label: "Post a project request" },
    ],
  },
] as const;

export const FOUR_STEP_ROUTE = [
  {
    id: "explore",
    step: "1",
    title: "Explore",
    status: "Available now",
    heading: "Start with the rules",
    body: "Use occupation families and official starting points to understand roles, work types and the boundaries that apply before any arrangement is considered.",
    href: "/categories",
    label: "Explore occupation families",
  },
  {
    id: "prepare",
    step: "2",
    title: "Prepare",
    status: "Available now",
    heading: "Build a lawful pathway",
    body: "Find starting points for supervision, skills, qualifications, licences, insurance and independent-business preparation.",
    href: "/readiness",
    label: "Open work readiness",
  },
  {
    id: "check",
    step: "3",
    title: "Check",
    status: "Available now",
    heading: "Check the real work",
    body: "Confirm the actual task, jurisdiction, authority, scope, safety and written agreement before anyone relies on a general guide.",
    href: "/safety",
    label: "Use the safety checklist",
  },
  {
    id: "connect",
    step: "4",
    title: "Connect",
    status: "Live worldwide",
    heading: "Connect on the live marketplace",
    body: "Post a job, list lawful work, compare quotes and settle the work directly. A listing, quote or operator document check is not a licence, qualification, insurance policy or guarantee of work.",
    href: "/#customer-information",
    label: "Request a quote or sign up for a service",
  },
] as const;

export const ROLE_DISTINCTIONS = [
  {
    title: "Independent providers",
    body: "Tradespeople, labourers, professionals, trainers and other providers list lawful work, set their own scope and pricing, and remain responsible for licences, insurance, tax and safety in the job location.",
  },
  {
    title: "Clients and homeowners",
    body: "Homeowners and other clients can post a request, compare quotes and contract directly with a provider. Uber Tradies is not a party to that work contract.",
  },
  {
    title: "Employers",
    body: "An employee vacancy, apprenticeship or traineeship is a different relationship from an independent quote. The identified employer remains accountable for pay, supervision, safety and lawful terms.",
  },
  {
    title: "Applicants",
    body: "People seeking work, training or supervised entry can browse listings and official pathways. Uber Tradies does not run a public résumé directory and does not guarantee work.",
  },
  {
    title: "Government buyers",
    body: "Government and institutional buyers can discover providers and post tenders. Each agency still runs its own procurement, probity, insurance and credential checks.",
  },
  {
    title: "Educators and trainers",
    body: "Nurse educators, teachers, tutors, VET trainers and RTOs can list training services. School teaching, tutoring and accredited training remain distinct, and a listing is not a registration decision.",
  },
] as const;

export const PROJECT_TEAM_ROLES = [
  {
    group: "Project authority",
    roles: [
      {
        title: "Developer or project sponsor",
        body: "Defines the project purpose, funding, land interests and development responsibilities. Authority, contracting entity, project classification and planning pathway must be identified.",
      },
      {
        title: "Owner or authorised client",
        body: "Gives lawful instructions and confirms who may commit the project or property. A contact name alone cannot establish authority.",
      },
      {
        title: "Builder or principal contractor",
        body: "Carries the contracted construction and site-control responsibilities. Licence class, entity, project scope, insurance, contract and jurisdiction must match.",
      },
      {
        title: "Project or construction manager",
        body: "Coordinates agreed project functions without silently assuming another duty-holder’s legal role.",
      },
    ],
  },
  {
    group: "Design and statutory independence",
    roles: [
      {
        title: "Architect or design practitioner",
        body: "Provides design services within the person’s protected title, registration and declared scope. Drawings alone do not establish registration or authority.",
      },
      {
        title: "Professional engineer",
        body: "Provides discipline-specific engineering work within a lawful scope. Discipline, registration class, competence, insurance and project scope must align.",
      },
      {
        title: "Certifier or building surveyor",
        body: "Performs independent statutory functions permitted by registration and appointment. A certifier is not the project manager or site supervisor.",
      },
      {
        title: "Surveyor, planner or approval consultant",
        body: "Supports site, boundary, planning and approval work within the applicable professional scope.",
      },
    ],
  },
  {
    group: "Site delivery and supervision",
    roles: [
      {
        title: "Trade contractor",
        body: "Provides a defined trade package through the correctly licensed entity and accountable people.",
      },
      {
        title: "Plant, logistics or site operator",
        body: "Supports transport, lifting, access, plant operation, delivery and site logistics. High-risk licences, competency, fatigue and traffic controls may apply.",
      },
      {
        title: "Labourer or site-support worker",
        body: "Performs lawful support tasks under the real employer, host, contractor and supervision arrangements.",
      },
      {
        title: "Apprentice, trainee or learner",
        body: "Develops skills through paid, structured and risk-appropriate work and training. Restricted-work limits still apply.",
      },
    ],
  },
  {
    group: "Digital and project systems",
    roles: [
      {
        title: "Technology, data or cyber provider",
        body: "Supports project systems, devices, modelling, access control, communications, data and digital delivery. Access, privacy, cybersecurity, credentials, backups and intellectual property need controlled workflows.",
      },
    ],
  },
] as const;

export const PROJECT_TEAM_GATES = [
  "Client identity and authority",
  "Project location, class and approval pathway",
  "Distinct roles and allocated responsibilities",
  "Registration, licence and authorised scope",
  "Insurance and role-specific financial safeguards",
  "Certifier independence and conflicts",
  "Design declarations and controlled documents",
  "Worker status, labour hire and lawful pay",
  "Supervision, competence and training",
  "Site safety, induction and high-risk work",
  "Contracts, prices, commissions and conflicts",
  "Current evidence, dispute handling and suspension",
] as const;

export const SAFETY_CHECKLIST = [
  {
    title: "Confirm the business",
    body: "Check the provider’s legal name, ABN or local business registration, contact details and references. Confirm that the person quoting is authorised to contract for the business and that the written agreement names the correct party.",
  },
  {
    title: "Confirm job-specific authority",
    body: "Licence and permit requirements depend on the activity, state, territory, country and local area. Confirm the licence class, holder, status, expiry and whether it covers the exact work and contracting role. Ask the relevant regulator where uncertain.",
  },
  {
    title: "Confirm insurance and scope",
    body: "Request evidence of current cover and ask the provider or insurer whether it responds to the proposed work. Use a written scope that covers price, variations, exclusions, site access, materials, permits, safety responsibilities, timing, defects, cancellation, payment stages and dispute handling.",
  },
  {
    title: "Pause on warning signs",
    body: "Do not proceed where identity or licence details cannot be confirmed, the provider pressures immediate payment, discourages written terms, requests unusual payment methods, makes unsupported approval claims, or asks you to bypass permits or safety obligations.",
  },
] as const;

export const SCAM_STOP_SIGNS = [
  "Someone demands recruitment, training, registration, equipment or account top-up money before earnings.",
  "You are asked to move money, buy gift cards, transfer cryptocurrency or receive and redirect packages.",
  "Identity documents, tax file numbers, bank details, passwords or verification codes are requested too early.",
  "An unknown contact asks you to install remote-access software or take control of your accounts.",
  "The offer is rushed, unusually well paid for vague work, or bundled with a visa or residency guarantee.",
  "A listing, badge or familiar website is treated as proof that a job, licence or payment is genuine.",
] as const;

export const JURISDICTION_CAVEAT =
  "Australian official starting points are listed for convenience. Users outside Australia should check the equivalent local regulator, register, training authority, workplace agency and consumer body for the job location. These links are not endorsements, applications, referrals or eligibility decisions.";

export const PLATFORM_LIMITS =
  "Uber Tradies does not automatically verify licences or credentials, does not employ people, and does not guarantee work. Providers self-declare credentials. Clients, employers, educators and government buyers must independently verify licences, registrations, insurance and local regulatory compliance before engaging.";
