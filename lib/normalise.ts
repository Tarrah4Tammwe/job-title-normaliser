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

// Seniority keyword maps — order matters (more specific first)
const CSUITE: string[] = [
  "chief executive", "ceo", "chief operating", "coo", "chief financial", "cfo",
  "chief technology", "cto", "chief information", "cio", "chief marketing", "cmo",
  "chief people", "chief hr", "chief revenue", "cro", "chief product", "cpo",
  "chief data", "cdo", "chief legal", "clo", "chief of staff", "managing director",
  "md", "president", "founder", "co-founder", "cofounder", "owner", "principal owner",
  "executive director", "director general"
];

const VP: string[] = [
  "vice president", "vp ", "svp", "evp", "senior vice president",
  "executive vice president", "group vice president"
];

const DIRECTOR: string[] = [
  "director", "head of", "head,", "global head", "regional head",
  "divisional head", "general manager", "gm"
];

const MANAGER: string[] = [
  "manager", "mgr", "lead", "supervisor", "superintendent",
  "team lead", "team leader", "practice lead", "chapter lead", "squad lead"
];

const SENIOR_IC: string[] = [
  "senior", "sr ", "sr.", "principal", "staff ", "distinguished",
  "specialist", "expert", "consultant", "architect", "strategist"
];

const MID_IC: string[] = [
  "associate", "assoc", "mid ", "mid-level"
];

const JUNIOR_IC: string[] = [
  "junior", "jr ", "jr.", "entry", "graduate", "intern", "trainee",
  "apprentice", "assistant"
];

// Department / function area keyword maps
const DEPARTMENT_MAP: { [key: string]: string } = {
  // Engineering
  "engineer": "Engineering",
  "developer": "Engineering",
  "dev ": "Engineering",
  "software": "Engineering",
  "backend": "Engineering",
  "frontend": "Engineering",
  "full stack": "Engineering",
  "fullstack": "Engineering",
  "devops": "Engineering",
  "sre": "Engineering",
  "platform": "Engineering",
  "infrastructure": "Engineering",
  "data engineer": "Engineering",
  "ml engineer": "Engineering",
  "machine learning engineer": "Engineering",
  "firmware": "Engineering",
  "embedded": "Engineering",
  "qa engineer": "Engineering",
  "test engineer": "Engineering",
  // Product
  "product": "Product",
  "pm ": "Product",
  "pmo": "Product",
  "scrum": "Product",
  "agile": "Product",
  "delivery": "Product",
  // Design
  "design": "Design",
  "ux": "Design",
  "ui ": "Design",
  "user experience": "Design",
  "user interface": "Design",
  "visual": "Design",
  "creative": "Design",
  "brand": "Design",
  "graphic": "Design",
  "motion": "Design",
  // Data & Analytics
  "data analyst": "Data & Analytics",
  "data science": "Data & Analytics",
  "data scientist": "Data & Analytics",
  "analyst": "Data & Analytics",
  "analytics": "Data & Analytics",
  "insights": "Data & Analytics",
  "bi ": "Data & Analytics",
  "business intelligence": "Data & Analytics",
  "reporting": "Data & Analytics",
  // Marketing
  "marketing": "Marketing",
  "growth": "Marketing",
  "seo": "Marketing",
  "sem": "Marketing",
  "content": "Marketing",
  "copywriter": "Marketing",
  "copywriting": "Marketing",
  "social media": "Marketing",
  "brand manager": "Marketing",
  "demand generation": "Marketing",
  "performance marketing": "Marketing",
  "paid media": "Marketing",
  // Sales
  "sales": "Sales",
  "account executive": "Sales",
  "account manager": "Sales",
  "business development": "Sales",
  "bdr": "Sales",
  "sdr": "Sales",
  "revenue": "Sales",
  "commercial": "Sales",
  // HR & People
  "human resources": "HR & People",
  "hr ": "HR & People",
  "people": "HR & People",
  "talent": "HR & People",
  "recruiter": "HR & People",
  "recruiting": "HR & People",
  "learning": "HR & People",
  "l&d": "HR & People",
  "organisational": "HR & People",
  "organizational": "HR & People",
  "culture": "HR & People",
  "dei": "HR & People",
  // Finance
  "finance": "Finance",
  "financial": "Finance",
  "accounting": "Finance",
  "accountant": "Finance",
  "controller": "Finance",
  "treasury": "Finance",
  "fp&a": "Finance",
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
  "operations": "Operations",
  "ops ": "Operations",
  "supply chain": "Operations",
  "logistics": "Operations",
  "procurement": "Operations",
  "facilities": "Operations",
  "office manager": "Operations",
  // Customer Success
  "customer success": "Customer Success",
  "customer support": "Customer Success",
  "customer service": "Customer Success",
  "client success": "Customer Success",
  "client services": "Customer Success",
  "support": "Customer Success",
  "helpdesk": "Customer Success",
  // Security
  "security": "Security",
  "infosec": "Security",
  "cybersecurity": "Security",
  "penetration": "Security",
  "soc analyst": "Security",
  // AI/ML
  "machine learning": "AI & ML",
  "artificial intelligence": "AI & ML",
  "ai ": "AI & ML",
  "nlp": "AI & ML",
  "computer vision": "AI & ML",
  "research scientist": "AI & ML",
  // Executive/General
  "chief": "Executive",
  "executive": "Executive",
  "strategy": "Strategy",
  "strategic": "Strategy",
  "transformation": "Strategy",
  "change management": "Strategy",
};

// Title normalisation overrides — common messy titles mapped to clean form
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
  "sde ii": "Senior Software Development Engineer",
  "sde iii": "Staff Software Development Engineer",
  "ui/ux designer": "UI/UX Designer",
  "ui ux designer": "UI/UX Designer",
  "ux/ui designer": "UI/UX Designer",
  "full stack developer": "Full Stack Developer",
  "fullstack developer": "Full Stack Developer",
  "full-stack developer": "Full Stack Developer",
  "full stack engineer": "Full Stack Engineer",
  "bdr": "Business Development Representative",
  "sdr": "Sales Development Representative",
  "ae": "Account Executive",
  "am": "Account Manager",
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
    .replace(/\bCeo\b/g, "CEO")
    .replace(/\bCto\b/g, "CTO")
    .replace(/\bCfo\b/g, "CFO")
    .replace(/\bCoo\b/g, "COO")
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
  for (const kw of CSUITE) {
    if (lc.includes(kw)) return { seniority: "C-Suite / Executive", band: 6 };
  }
  for (const kw of VP) {
    if (lc.includes(kw)) return { seniority: "VP / Senior Leadership", band: 5 };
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
  // Longer keys first for specificity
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
  const mgmt = ["C-Suite / Executive", "VP / Senior Leadership", "Director / Head", "Manager / Lead"];
  const is_management = mgmt.includes(seniority);
  return {
    is_management,
    is_individual_contributor: !is_management,
  };
}

function buildNormalisedTitle(lc: string, original: string): { title: string; confidence: number } {
  // Check overrides first
  const trimmed = lc.trim();
  if (TITLE_OVERRIDES[trimmed]) {
    return { title: TITLE_OVERRIDES[trimmed], confidence: 0.98 };
  }
  // Partial override match
  for (const [key, val] of Object.entries(TITLE_OVERRIDES)) {
    if (trimmed.startsWith(key) || trimmed.endsWith(key)) {
      return { title: val, confidence: 0.9 };
    }
  }
  // Fall back to title-casing the cleaned input
  return { title: toTitleCase(original.replace(/[^\w\s\/&+\-\.]/g, " ").replace(/\s+/g, " ").trim()), confidence: 0.75 };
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
