export interface NormalisedTitle {
  input: string;
  normalised_title: string;
  department: string;
  seniority: string;
  seniority_band: number; // 1 (junior) to 6 (c-suite)
  function_area: string;
  is_management: boolean;
  is_individual_contributor: boolean;
  confidence: number; // 0-1
}

// Short acronyms that need boundary matching to avoid substring collisions
const CSUITE_EXACT: string[] = ["ceo","cto","cfo","coo","cmo","cpo","cdo","cro","cio","clo","md"];

// Long phrases — safe from mid-word collision
const CSUITE_PHRASES: string[] = [
  "chief executive","chief operating","chief financial","chief technology",
  "chief information","chief marketing","chief people","chief hr","chief revenue",
  "chief product","chief data","chief legal","chief of staff","managing director",
  "founder","co-founder","cofounder","principal owner",
  "executive director","director general","president",
];

// VP checked BEFORE C-suite so "vice president" doesn't trigger "president" in CSUITE_PHRASES
const VP_PHRASES: string[] = [
  "vice president","svp","evp","senior vice president",
  "executive vice president","group vice president",
];

const DIRECTOR: string[] = [
  "director","head of","head,","global head","regional head",
  "divisional head","general manager",
];

const MANAGER: string[] = [
  "manager","mgr","lead","supervisor","superintendent",
  "team lead","team leader","practice lead","chapter lead","squad lead",
];

const SENIOR_IC: string[] = [
  "senior","sr ","sr.","principal","staff ","distinguished",
  "specialist","expert","consultant","architect","strategist",
];

const MID_IC: string[] = ["associate","assoc","mid ","mid-level"];

const JUNIOR_IC: string[] = [
  "junior","jr ","jr.","entry","graduate","intern","trainee",
  "apprentice","assistant",
];

// Department map — longer/more specific keys first (enforced by sort at runtime)
const DEPARTMENT_MAP: { [key: string]: string } = {
  // Security — explicit compound keys BEFORE bare "engineer" to prevent collision
  "security engineer": "Security",
  "security analyst": "Security",
  "security architect": "Security",
  "soc analyst": "Security",
  // Engineering
  "machine learning engineer": "Engineering",
  "data engineer": "Engineering",
  "ml engineer": "Engineering",
  "qa engineer": "Engineering",
  "test engineer": "Engineering",
  "software engineer": "Engineering",
  "software developer": "Engineering",
  "full stack": "Engineering",
  "fullstack": "Engineering",
  "engineer": "Engineering",
  "developer": "Engineering",
  "dev ": "Engineering",
  "software": "Engineering",
  "backend": "Engineering",
  "frontend": "Engineering",
  "devops": "Engineering",
  "sre": "Engineering",
  "platform": "Engineering",
  "infrastructure": "Engineering",
  "firmware": "Engineering",
  "embedded": "Engineering",
  // AI / ML — longer phrases before bare "ai"
  "machine learning": "AI & ML",
  "artificial intelligence": "AI & ML",
  "computer vision": "AI & ML",
  "research scientist": "AI & ML",
  "nlp": "AI & ML",
  "ai ": "AI & ML",
  // Data & Analytics — compound keys before "analyst"
  "data scientist": "Data & Analytics",
  "data science": "Data & Analytics",
  "data analyst": "Data & Analytics",
  "business intelligence": "Data & Analytics",
  "performance analyst": "Data & Analytics",
  "analyst": "Data & Analytics",
  "analytics": "Data & Analytics",
  "insights": "Data & Analytics",
  "bi ": "Data & Analytics",
  "reporting": "Data & Analytics",
  // Product
  "product": "Product",
  "pm ": "Product",
  "pmo": "Product",
  "scrum": "Product",
  "agile": "Product",
  "delivery": "Product",
  // Design
  "user experience": "Design",
  "user interface": "Design",
  "ui/ux": "Design",
  "ux/ui": "Design",
  "design": "Design",
  "ux": "Design",
  "ui ": "Design",
  "visual": "Design",
  "graphic": "Design",
  "motion": "Design",
  // Marketing — compound before bare "brand"
  "performance marketing": "Marketing",
  "demand generation": "Marketing",
  "paid media": "Marketing",
  "social media": "Marketing",
  "brand manager": "Marketing",
  "brand strategist": "Marketing",
  "marketing": "Marketing",
  "growth": "Marketing",
  "seo": "Marketing",
  "sem": "Marketing",
  "content": "Marketing",
  "copywriter": "Marketing",
  "copywriting": "Marketing",
  // Sales — compound before bare "account"
  "account executive": "Sales",
  "account manager": "Sales",
  "business development": "Sales",
  "sales": "Sales",
  "bdr": "Sales",
  "sdr": "Sales",
  "revenue": "Sales",
  "commercial": "Sales",
  // Customer Success — compound before "support"
  "customer success": "Customer Success",
  "customer support": "Customer Success",
  "customer service": "Customer Success",
  "client success": "Customer Success",
  "client services": "Customer Success",
  "support": "Customer Success",
  "helpdesk": "Customer Success",
  // HR & People
  "human resources": "HR & People",
  "hr ": "HR & People",
  "people": "HR & People",
  "talent": "HR & People",
  "recruiter": "HR & People",
  "recruiting": "HR & People",
  "l&d": "HR & People",
  "learning": "HR & People",
  "organisational": "HR & People",
  "organizational": "HR & People",
  "culture": "HR & People",
  "dei": "HR & People",
  // Finance
  "fp&a": "Finance",
  "finance": "Finance",
  "financial": "Finance",
  "accounting": "Finance",
  "accountant": "Finance",
  "controller": "Finance",
  "treasury": "Finance",
  "audit": "Finance",
  "tax": "Finance",
  "payroll": "Finance",
  // Legal
  "legal": "Legal",
  "counsel": "Legal",
  "lawyer": "Legal",
  "solicitor": "Legal",
  "compliance": "Legal",
  "regulatory": "Legal",
  "paralegal": "Legal",
  // Operations
  "supply chain": "Operations",
  "operations": "Operations",
  "ops ": "Operations",
  "logistics": "Operations",
  "procurement": "Operations",
  "facilities": "Operations",
  "office manager": "Operations",
  // Security (bare keyword — after compound keys)
  "security": "Security",
  "infosec": "Security",
  "cybersecurity": "Security",
  "penetration": "Security",
  // Executive / Strategy
  "strategy": "Strategy",
  "strategic": "Strategy",
  "transformation": "Strategy",
  "change management": "Strategy",
};

// Common messy titles → clean canonical form
const TITLE_OVERRIDES: { [key: string]: string } = {
  "ceo": "Chief Executive Officer",
  "cto": "Chief Technology Officer",
  "cfo": "Chief Financial Officer",
  "coo": "Chief Operating Officer",
  "cmo": "Chief Marketing Officer",
  "cpo": "Chief Product Officer",
  "cdo": "Chief Data Officer",
  "cro": "Chief Revenue Officer",
  "cio": "Chief Information Officer",
  "clo": "Chief Legal Officer",
  "vp engineering": "VP of Engineering",
  "vp product": "VP of Product",
  "vp sales": "VP of Sales",
  "vp marketing": "VP of Marketing",
  "vp finance": "VP of Finance",
  "vp hr": "VP of People",
  "vp people": "VP of People",
  "head of people": "Head of People",
  "head of hr": "Head of People",
  "head of human resources": "Head of People",
  "hr manager": "HR Manager",
  "hr director": "HR Director",
  "swe": "Software Engineer",
  "sde": "Software Development Engineer",
  "ui/ux designer": "UI/UX Designer",
  "ux/ui designer": "UI/UX Designer",
  "full stack developer": "Full Stack Developer",
  "fullstack developer": "Full Stack Developer",
  "full-stack developer": "Full Stack Developer",
  "full stack engineer": "Full Stack Engineer",
  "bdr": "Business Development Representative",
  "sdr": "Sales Development Representative",
  "csm": "Customer Success Manager",
  "tam": "Technical Account Manager",
  "tpm": "Technical Program Manager",
  "em": "Engineering Manager",
};

function clean(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s\/&+\-\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toTitleCase(str: string): string {
  const lowers = ["of", "the", "and", "in", "at", "for", "a", "an", "to"];
  return str
    .split(" ")
    .map((w, i) =>
      i === 0 || !lowers.includes(w.toLowerCase())
        ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        : w.toLowerCase()
    )
    .join(" ")
    .replace(/\bUx\b/g, "UX")
    .replace(/\bUi\b/g, "UI")
    .replace(/\bHr\b/g, "HR")
    .replace(/\bSeo\b/g, "SEO")
    .replace(/\bAi\b/g, "AI")
    .replace(/\bMl\b/g, "ML")
    .replace(/\bSre\b/g, "SRE")
    .replace(/\bQa\b/g, "QA")
    .replace(/\bApi\b/g, "API")
    .replace(/\bVp\b/g, "VP")
    .replace(/\bSvp\b/g, "SVP")
    .replace(/\bEvp\b/g, "EVP")
    .replace(/\bMd\b/g, "MD")
    .replace(/\bGm\b/g, "GM")
    .replace(/\bBdr\b/g, "BDR")
    .replace(/\bSdr\b/g, "SDR")
    .replace(/\bCsm\b/g, "CSM");
}

function detectSeniority(lc: string): { seniority: string; band: number } {
  const padded = " " + lc + " ";

  // VP checked FIRST — prevents "vice president" triggering "president" in C-suite
  for (const kw of VP_PHRASES) {
    if (lc.includes(kw)) return { seniority: "VP / Senior Leadership", band: 5 };
  }
  // "vp" as standalone acronym — boundary check via padded string
  if (padded.includes(" vp ") || padded.includes(" vp,") || lc === "vp") {
    return { seniority: "VP / Senior Leadership", band: 5 };
  }

  // C-suite exact acronyms — boundary checked
  for (const kw of CSUITE_EXACT) {
    if (padded.includes(" " + kw + " ") || lc === kw) {
      return { seniority: "C-Suite / Executive", band: 6 };
    }
  }
  // C-suite long phrases — safe from substring issues by length
  for (const kw of CSUITE_PHRASES) {
    if (lc.includes(kw)) return { seniority: "C-Suite / Executive", band: 6 };
  }

  for (const kw of DIRECTOR) {
    if (lc.includes(kw)) return { seniority: "Director / Head", band: 4 };
  }
  for (const kw of MANAGER) {
    if (lc.includes(kw)) return { seniority: "Manager / Lead", band: 3 };
  }
  for (const kw of SENIOR_IC) {
    if (lc.includes(kw)) return { seniority: "Senior Individual Contributor", band: 3 };
  }
  for (const kw of MID_IC) {
    if (lc.includes(kw)) return { seniority: "Mid-Level", band: 2 };
  }
  for (const kw of JUNIOR_IC) {
    if (lc.includes(kw)) return { seniority: "Junior / Entry Level", band: 1 };
  }
  return { seniority: "Individual Contributor", band: 2 };
}

function detectDepartment(lc: string): string {
  // Sort by key length descending — longer/more specific keys win
  const sorted = Object.entries(DEPARTMENT_MAP).sort(
    (a, b) => b[0].length - a[0].length
  );
  for (const [kw, dept] of sorted) {
    if (lc.includes(kw)) return dept;
  }
  return "General";
}

function detectManagement(seniority: string): {
  is_management: boolean;
  is_individual_contributor: boolean;
} {
  const mgmt = [
    "C-Suite / Executive",
    "VP / Senior Leadership",
    "Director / Head",
    "Manager / Lead",
  ];
  const is_management = mgmt.includes(seniority);
  return { is_management, is_individual_contributor: !is_management };
}

function buildNormalisedTitle(lc: string, original: string): { title: string; confidence: number } {
  const trimmed = lc.trim();
  if (TITLE_OVERRIDES[trimmed]) {
    return { title: TITLE_OVERRIDES[trimmed], confidence: 0.98 };
  }
  for (const [key, val] of Object.entries(TITLE_OVERRIDES)) {
    if (trimmed.startsWith(key) || trimmed.endsWith(key)) {
      return { title: val, confidence: 0.9 };
    }
  }
  return {
    title: toTitleCase(
      original.replace(/[^\w\s\/&+\-\.]/g, " ").replace(/\s+/g, " ").trim()
    ),
    confidence: 0.75,
  };
}

export function normaliseTitle(input: string): NormalisedTitle {
  const lc = clean(input);
  const { seniority, band } = detectSeniority(lc);
  const department = detectDepartment(lc);
  const { is_management, is_individual_contributor } = detectManagement(seniority);
  const { title, confidence } = buildNormalisedTitle(lc, input);

  return {
    input,
    normalised_title: title,
    department,
    seniority,
    seniority_band: band,
    function_area: department,
    is_management,
    is_individual_contributor,
    confidence,
  };
}
