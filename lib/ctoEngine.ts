/**
 * CTO Decision Engine
 * Rule-based, deterministic recommendations for architecture and execution planning.
 */

// --- Types ---

export type ProductType =
  | "saas"
  | "marketplace"
  | "content"
  | "ecommerce"
  | "api"
  | "other";

export type BudgetLevel = "low" | "medium" | "high";

export type ProjectStatus = "MVP" | "Scaling" | "Planning";

export interface ProjectInput {
  productType?: string;
  expectedUsers?: number | string;
  teamSize?: number | string;
  timelineMonths?: number | string;
  budgetLevel?: string;
  [key: string]: unknown;
}

export interface ProjectAnalysis {
  productType: ProductType;
  expectedUsers: number;
  teamSize: number;
  timelineMonths: number;
  budgetLevel: BudgetLevel;
}

export interface ArchitectureRecommendation {
  architectureType: string;
  databaseChoice: string;
  hostingChoice: string;
  reasoning: string;
  tradeoffs: string[];
  scalabilityPlan: string[];
}

export interface ExecutionPhase {
  id: string;
  title: string;
  objective: string;
  keyTasks: string[];
  suggestedTools: string[];
  estimatedTime: string;
}

export interface InfraDetails {
  estimatedMonthlyCost: string;
  scalabilityNotes: string[];
}

// --- Normalization helpers ---

const PRODUCT_TYPE_MAP: Record<string, ProductType> = {
  saas: "saas",
  "b2b saas": "saas",
  marketplace: "marketplace",
  content: "content",
  ecommerce: "ecommerce",
  api: "api",
  default: "other",
};

const BUDGET_LEVEL_MAP: Record<string, BudgetLevel> = {
  low: "low",
  medium: "medium",
  high: "high",
  minimal: "low",
  moderate: "medium",
  premium: "high",
};

function toNumber(val: number | string | undefined, defaultVal: number): number {
  if (val === undefined || val === null) return defaultVal;
  const n = typeof val === "string" ? parseInt(val, 10) : val;
  return isNaN(n) ? defaultVal : Math.max(0, n);
}

/**
 * Normalizes raw project input into a structured analysis.
 * Handles missing fields, type coercion, and enum mapping.
 */
export function analyzeProjectInput(input: ProjectInput): ProjectAnalysis {
  const productTypeRaw = String(input.productType ?? "other").toLowerCase();
  const productType =
    PRODUCT_TYPE_MAP[productTypeRaw] ?? PRODUCT_TYPE_MAP.default;

  const budgetRaw = String(input.budgetLevel ?? "medium").toLowerCase();
  const budgetLevel = BUDGET_LEVEL_MAP[budgetRaw] ?? "medium";

  return {
    productType,
    expectedUsers: toNumber(input.expectedUsers, 1000),
    teamSize: toNumber(input.teamSize, 1),
    timelineMonths: toNumber(input.timelineMonths, 3),
    budgetLevel,
  };
}

/**
 * Rule-based architecture recommendation.
 * Deterministic; no external AI.
 */
export function recommendArchitecture(
  analysis: ProjectAnalysis
): ArchitectureRecommendation {
  const { expectedUsers, teamSize, timelineMonths, budgetLevel } = analysis;
  const isSoloFounder = teamSize <= 1;

  // Rule: expectedUsers < 10000 AND teamSize <= 2 → Modular Monolith
  const useModularMonolith =
    expectedUsers < 10000 && teamSize <= 2;

  // Rule: timelineMonths < 3 → Avoid microservices
  const avoidMicroservices = timelineMonths < 3;

  // Rule: budgetLevel = low → Avoid managed Kubernetes
  const avoidK8s = budgetLevel === "low";

  // Rule: solo founder → Prefer Supabase + Vercel
  const preferSupabaseVercel = isSoloFounder;

  // Decision logic
  let architectureType: string;
  let databaseChoice: string;
  let hostingChoice: string;
  let reasoning: string;
  let tradeoffs: string[];
  let scalabilityPlan: string[];

  if (preferSupabaseVercel && useModularMonolith) {
    architectureType = "Modular Monolith";
    databaseChoice = "PostgreSQL (Supabase)";
    hostingChoice = "Vercel";
    reasoning =
      "Solo founder with small team and modest user expectations. Supabase + Vercel minimizes ops burden, provides auth and real-time out of the box, and scales to ~10k users. Modular monolith keeps complexity low while preserving future extraction options.";
    tradeoffs = [
      "Cold starts may add 100–300ms latency for infrequent serverless invocations",
      "Vendor lock-in to Vercel/Supabase; migration requires planning",
      "Connection pooling (PgBouncer) recommended beyond ~5k concurrent connections",
    ];
    scalabilityPlan = [
      "Vercel Pro recommended beyond 100GB bandwidth",
      "Supabase Pro for larger DB and connection limits",
      "Consider Redis (Upstash) for caching at 5k+ users",
    ];
  } else if (useModularMonolith && avoidMicroservices) {
    architectureType = "Modular Monolith";
    databaseChoice =
      budgetLevel === "low"
        ? "PostgreSQL (Supabase/Neon)"
        : "PostgreSQL (Neon/Railway)";
    hostingChoice = avoidK8s
      ? "Vercel + Edge Functions"
      : "Vercel or Railway";
    reasoning =
      "Short timeline and small team favor a modular monolith. Avoid microservices to reduce coordination overhead. PostgreSQL provides relational integrity and JSON support. Serverless hosting keeps costs predictable.";
    tradeoffs = [
      "Monolith can become harder to scale independently; enforce module boundaries",
      "Limited to single-region deployment on free/low tiers",
    ];
    scalabilityPlan = [
      "Horizontal scaling via Vercel/serverless auto-scaling",
      "Add read replicas when write load increases",
      "Introduce message queue (e.g. Inngest) for async jobs at scale",
    ];
  } else if (avoidK8s) {
    architectureType = "Serverless + Monolith";
    databaseChoice = "PostgreSQL (Supabase/Neon)";
    hostingChoice = "Vercel + Edge Functions";
    reasoning =
      "Low budget rules out managed Kubernetes. Serverless + monolith keeps costs minimal while supporting growth. PostgreSQL and Vercel scale to ~10k users without major refactoring.";
    tradeoffs = [
      "Cold starts for infrequent requests",
      "Vendor lock-in to serverless ecosystem",
    ];
    scalabilityPlan = [
      "Upgrade to Vercel Pro for higher limits",
      "Supabase connection pooling at scale",
      "Edge caching for static and semi-static content",
    ];
  } else {
    architectureType = "Modular Monolith";
    databaseChoice = "PostgreSQL (Neon/Supabase)";
    hostingChoice = "Vercel";
    reasoning =
      "Balanced default for MVP: modular monolith with PostgreSQL and Vercel. Keeps complexity low while preserving scalability options. Adjust as user count and team grow.";
    tradeoffs = [
      "Evaluate microservices only when team size > 5 and clear domain boundaries exist",
      "Consider managed K8s (e.g. Railway, Render) only with higher budget",
    ];
    scalabilityPlan = [
      "Scale vertically first, then horizontally",
      "Add caching layer before database scaling",
      "Split services only when monolith becomes a bottleneck",
    ];
  }

  return {
    architectureType,
    databaseChoice,
    hostingChoice,
    reasoning,
    tradeoffs,
    scalabilityPlan,
  };
}

/**
 * Generates execution plan phases from analysis.
 * Deterministic; phases adapt to team size and timeline.
 */
export function generateExecutionPlan(
  analysis: ProjectAnalysis
): ExecutionPhase[] {
  const { teamSize, timelineMonths, productType } = analysis;
  const isSolo = teamSize <= 1;

  const basePhases: ExecutionPhase[] = [
    {
      id: "1",
      title: "Foundation & Setup",
      objective: "Establish project structure, tooling, and core infrastructure.",
      keyTasks: [
        "Initialize Next.js with App Router and TypeScript",
        "Configure Tailwind and design tokens",
        "Set up Supabase project and schema",
        "Implement auth flow (email + OAuth)",
      ],
      suggestedTools: ["Cursor", "GitHub Copilot", "v0.dev"],
      estimatedTime: isSolo ? "1–2 weeks" : "1 week",
    },
    {
      id: "2",
      title: "Core Features",
      objective: "Build primary user-facing features and data flows.",
      keyTasks: [
        "Implement main dashboard and navigation",
        "Build CRUD for core entities",
        "Add real-time updates via Supabase subscriptions",
        productType === "saas" || productType === "ecommerce"
          ? "Integrate payment (Stripe)"
          : "Integrate key third-party APIs",
      ],
      suggestedTools: ["Cursor", "ChatGPT", "Claude"],
      estimatedTime: timelineMonths < 3 ? "2–3 weeks" : "3–4 weeks",
    },
    {
      id: "3",
      title: "Polish & Launch",
      objective: "Optimize performance, add monitoring, and prepare for production.",
      keyTasks: [
        "Add error tracking (Sentry)",
        "Implement analytics",
        "Performance audit and optimization",
        "Security review and deployment",
      ],
      suggestedTools: ["Lighthouse", "Sentry", "Vercel Analytics"],
      estimatedTime: "1 week",
    },
  ];

  return basePhases;
}

/**
 * Derives infra panel details from analysis and recommendation.
 */
export function getInfraDetails(
  analysis: ProjectAnalysis,
  recommendation: ArchitectureRecommendation
): InfraDetails {
  const { budgetLevel, expectedUsers } = analysis;

  let estimatedMonthlyCost: string;
  if (budgetLevel === "low") {
    estimatedMonthlyCost = "$25–75 (MVP), $150–400 (Scaling)";
  } else if (budgetLevel === "medium") {
    estimatedMonthlyCost = "$75–200 (MVP), $400–800 (Scaling)";
  } else {
    estimatedMonthlyCost = "$200–500 (MVP), $800–2000 (Scaling)";
  }

  return {
    estimatedMonthlyCost,
    scalabilityNotes: recommendation.scalabilityPlan,
  };
}
