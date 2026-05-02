// EcoVerify rule-based verification engine
// No AI, no LLM — pure pattern matching + scoring

export type ClaimCategory = "environmental" | "social" | "health" | "carbon" | "risky";
export type RiskLevel = "high" | "moderate" | "safe";

export interface Claim { text: string; category: ClaimCategory; }
export interface IngredientRisk { name: string; level: RiskLevel; note: string; }
export interface CertificationCheck { name: string; verified: boolean; region: "global" | "india"; }
export interface GreenwashingAlert { type: string; message: string; }

export interface VerificationResult {
  claims: Claim[];
  riskIngredients: IngredientRisk[];
  certifications: CertificationCheck[];
  greenwashingAlerts: GreenwashingAlert[];
  scores: {
    environmental: number;
    social: number;
    health: number;
    carbon: number;
    certification: number;
    ingredientSafety: number;
    greenwashingFree: number;
  };
  penalties: { misleading: number; riskIngredients: number; greenwashing: number; };
  totalScore: number;
  status: "Safe & Trusted" | "Moderate" | "Risky";
  statusColor: "success" | "warning" | "destructive";
  suggestion: string;
}

const CLAIM_PATTERNS: Record<ClaimCategory, string[]> = {
  environmental: ["eco friendly", "eco-friendly", "biodegradable", "recyclable", "compostable", "zero waste", "plastic free", "plastic-free", "sustainable"],
  social: ["fair trade", "fairtrade", "ethical sourcing", "ethically sourced", "cruelty free", "cruelty-free", "no child labor", "no child labour"],
  health: ["organic", "low sugar", "sugar free", "sugar-free", "gluten free", "gluten-free", "protein rich", "high protein", "natural"],
  carbon: ["carbon neutral", "carbon-neutral", "net zero", "net-zero", "climate positive"],
  risky: ["miracle cure", "doctor recommended", "doctor-recommended", "chemical free", "chemical-free", "toxin free", "toxin-free", "100% safe", "miracle"],
};

const HIGH_RISK = ["palm oil", "hydrogenated oil", "partially hydrogenated"];
const MODERATE_RISK = ["msg", "monosodium glutamate", "high sugar", "artificial color", "artificial colour", "sodium benzoate", "sulphate", "sulfate", "paraben", "high fructose"];
const SAFE_MARKERS = ["protein", "fiber", "vitamin", "calcium", "iron", "omega"];

const GLOBAL_CERTS = ["Fairtrade", "USDA Organic", "FSC", "Rainforest Alliance", "Vegan"];
const INDIA_CERTS = ["FSSAI", "ISI", "AGMARK", "India Organic", "Green Dot", "Brown Dot", "BIS", "Eco Mark"];

export function detectClaims(text: string): Claim[] {
  const lower = (text || "").toLowerCase();
  const found: Claim[] = [];
  (Object.keys(CLAIM_PATTERNS) as ClaimCategory[]).forEach((cat) => {
    CLAIM_PATTERNS[cat].forEach((pat) => {
      if (lower.includes(pat) && !found.some((f) => f.text.toLowerCase() === pat)) {
        found.push({ text: pat.replace(/\b\w/g, (c) => c.toUpperCase()), category: cat });
      }
    });
  });
  return found;
}

export function detectIngredientRisks(ingredientsText: string): IngredientRisk[] {
  const lower = (ingredientsText || "").toLowerCase();
  const out: IngredientRisk[] = [];
  HIGH_RISK.forEach((i) => { if (lower.includes(i)) out.push({ name: titleCase(i), level: "high", note: "High risk ingredient" }); });
  MODERATE_RISK.forEach((i) => { if (lower.includes(i)) out.push({ name: titleCase(i), level: "moderate", note: "Moderate risk additive" }); });
  SAFE_MARKERS.forEach((i) => { if (lower.includes(i)) out.push({ name: titleCase(i) + " Present", level: "safe", note: "Beneficial nutrient" }); });
  return dedupe(out, (x) => x.name);
}

export function verifyCertifications(labelsText: string, providedCerts: string[] = []): CertificationCheck[] {
  const lower = (labelsText || "").toLowerCase();
  const out: CertificationCheck[] = [];
  const all = [...GLOBAL_CERTS.map((c) => ({ c, r: "global" as const })), ...INDIA_CERTS.map((c) => ({ c, r: "india" as const }))];
  all.forEach(({ c, r }) => {
    const verified = lower.includes(c.toLowerCase()) || providedCerts.some((pc) => pc.toLowerCase().includes(c.toLowerCase()));
    if (verified) out.push({ name: c, verified: true, region: r });
  });
  return out;
}

export function detectGreenwashing(claims: Claim[], certs: CertificationCheck[], risks: IngredientRisk[]): GreenwashingAlert[] {
  const alerts: GreenwashingAlert[] = [];
  const certNames = certs.map((c) => c.name.toLowerCase());

  claims.forEach((cl) => {
    const t = cl.text.toLowerCase();
    if ((t.includes("eco") || t.includes("sustainable")) && certs.length === 0) {
      alerts.push({ type: "vague", message: `"${cl.text}" claim lacks proof / no certificate` });
    }
    if (t.includes("organic") && !certNames.some((c) => c.includes("organic"))) {
      alerts.push({ type: "unverified", message: `"Organic" claim partially verified — no USDA/India Organic cert` });
    }
    if (t.includes("natural") && risks.some((r) => r.level === "high" || r.level === "moderate")) {
      alerts.push({ type: "misleading", message: `"Natural" claim misleading — contains risky ingredients` });
    }
    if (cl.category === "carbon" && certs.length === 0) {
      alerts.push({ type: "no_proof", message: `"${cl.text}" claim has no third-party verification` });
    }
    if (cl.category === "risky") {
      alerts.push({ type: "fake", message: `Risky marketing language detected: "${cl.text}"` });
    }
  });
  return dedupe(alerts, (a) => a.message);
}

export function computeScore(claims: Claim[], certs: CertificationCheck[], risks: IngredientRisk[], alerts: GreenwashingAlert[]): VerificationResult {
  const has = (cat: ClaimCategory) => claims.some((c) => c.category === cat);
  const environmental = has("environmental") ? 18 : 8;
  const social = has("social") ? 9 : 4;
  const health = has("health") ? 12 : 6;
  const carbon = has("carbon") ? 9 : 3;
  const certification = Math.min(15, certs.length * 5);
  const highRisks = risks.filter((r) => r.level === "high").length;
  const modRisks = risks.filter((r) => r.level === "moderate").length;
  const safeBonus = risks.filter((r) => r.level === "safe").length;
  const ingredientSafety = Math.max(0, 10 - highRisks * 4 - modRisks * 2 + Math.min(2, safeBonus));
  const greenwashingFree = Math.max(0, 10 - alerts.length * 3);

  const positive = environmental + social + health + carbon + certification + ingredientSafety + greenwashingFree;
  const misleading = claims.filter((c) => c.category === "risky").length * 10;
  const riskPenalty = highRisks * 10;
  const greenwashPenalty = Math.min(15, alerts.length * 5);

  const total = Math.max(0, Math.min(100, positive - misleading - riskPenalty - greenwashPenalty));

  let status: VerificationResult["status"] = "Risky";
  let statusColor: VerificationResult["statusColor"] = "destructive";
  let suggestion = "Multiple red flags detected. Consider safer alternatives.";
  if (total >= 80) { status = "Safe & Trusted"; statusColor = "success"; suggestion = "Strong sustainability profile with verified certifications."; }
  else if (total >= 60) { status = "Moderate"; statusColor = "warning"; suggestion = "Good claims but contains some risk ingredients or weak proof. Review alerts."; }

  return {
    claims, riskIngredients: risks, certifications: certs, greenwashingAlerts: alerts,
    scores: { environmental, social, health, carbon, certification, ingredientSafety, greenwashingFree },
    penalties: { misleading, riskIngredients: riskPenalty, greenwashing: greenwashPenalty },
    totalScore: total, status, statusColor, suggestion,
  };
}

export function verifyProduct(input: { labels?: string; ingredients?: string; certifications?: string[]; description?: string; }): VerificationResult {
  const allText = [input.labels, input.description, (input.certifications || []).join(" ")].filter(Boolean).join(" ");
  const claims = detectClaims(allText);
  const risks = detectIngredientRisks(input.ingredients || "");
  const certs = verifyCertifications([input.labels, (input.certifications || []).join(" ")].join(" "), input.certifications || []);
  const alerts = detectGreenwashing(claims, certs, risks);
  return computeScore(claims, certs, risks, alerts);
}

function titleCase(s: string) { return s.replace(/\b\w/g, (c) => c.toUpperCase()); }
function dedupe<T>(arr: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>(); const out: T[] = [];
  arr.forEach((x) => { const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); } });
  return out;
}
