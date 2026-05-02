import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Loader2, ArrowRight, Search, Leaf, AlertTriangle, ShieldCheck, Sparkles, CheckCircle2, XCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { lookupProduct, type Product } from "@/lib/products";
import { verifyProduct, type VerificationResult } from "@/lib/verification";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const categoryColor: Record<string, string> = {
  environmental: "bg-success/15 text-success border-success/30",
  social: "bg-primary/15 text-primary border-primary/30",
  health: "bg-accent/30 text-accent-foreground border-accent/40",
  carbon: "bg-secondary text-secondary-foreground border-border",
  risky: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function Verify() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const initial = params.get("code") || "";
  const [code, setCode] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const result: VerificationResult | null = useMemo(
    () => (product ? verifyProduct({ labels: product.labels, ingredients: product.ingredients, certifications: product.certifications, description: product.name }) : null),
    [product]
  );

  const runLookup = async (barcode: string) => {
    if (!barcode.trim()) return;
    setLoading(true); setProduct(null); setNotFound(false); setSavedId(null);
    const p = await lookupProduct(barcode);
    setLoading(false);
    if (!p) { setNotFound(true); return; }
    setProduct(p);
  };

  useEffect(() => { if (initial) runLookup(initial); /* eslint-disable-next-line */ }, [initial]);

  // Save to history when result is ready & user is logged in
  useEffect(() => {
    if (!product || !result || savedId) return;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase.from("scan_history").insert({
        user_id: user.id,
        product_name: product.name,
        brand: product.brand,
        barcode: product.barcode,
        category: product.category,
        score: result.totalScore,
        status: result.status,
        claims: result.claims as any,
        risk_ingredients: result.riskIngredients as any,
        certifications: result.certifications as any,
        greenwashing_alerts: result.greenwashingAlerts as any,
      }).select("id").single();
      if (!error && data) setSavedId(data.id);
    })();
  }, [product, result, savedId]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="editorial-container py-10">
        <div className="text-xs uppercase tracking-widest text-primary font-medium mb-2">Verification</div>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight">Product analysis</h1>

        <form onSubmit={(e) => { e.preventDefault(); runLookup(code); }} className="mt-6 flex gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter barcode" className="h-12 pl-11 rounded-xl" />
          </div>
          <Button type="submit" className="h-12 px-5 rounded-xl">Verify <ArrowRight className="ml-1 h-4 w-4" /></Button>
        </form>
      </section>

      <section className="editorial-container pb-10 flex-1">
        {loading && (
          <div className="rounded-3xl border border-border bg-card p-12 grid place-items-center text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            Looking up product…
          </div>
        )}

        {notFound && !loading && (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <XCircle className="h-10 w-10 text-destructive mx-auto mb-3" />
            <h3 className="font-serif text-2xl font-semibold mb-2">Product not found</h3>
            <p className="text-muted-foreground">No match in OpenFoodFacts, GS1 or our India dataset for "{code}".</p>
            <Button variant="outline" className="mt-5" onClick={() => navigate("/")}>Try another</Button>
          </div>
        )}

        {product && result && (
          <div className="grid lg:grid-cols-3 gap-6 animate-fade-up">
            {/* Product info */}
            <div className="lg:col-span-1 rounded-3xl border border-border bg-card p-6 shadow-soft h-fit sticky lg:top-24">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.source.replace("_", " ")}</div>
              <h2 className="font-serif text-2xl font-semibold leading-tight">{product.name}</h2>
              <div className="text-muted-foreground mt-1">{product.brand}</div>

              <dl className="mt-6 space-y-3 text-sm">
                <Row label="Category" value={product.category} />
                <Row label="Country" value={product.country} />
                <Row label="Barcode" value={product.barcode} mono />
                <Row label="Labels" value={product.labels || "—"} />
                <Row label="Ingredients" value={product.ingredients || "—"} small />
                <Row label="Certifications" value={product.certifications.join(", ") || "None declared"} />
              </dl>

              <Link to="/dashboard" className="mt-6 block">
                <Button className="w-full rounded-xl gradient-hero shadow-glow">View full dashboard <ArrowRight className="ml-1 h-4 w-4" /></Button>
              </Link>
            </div>

            {/* Modules */}
            <div className="lg:col-span-2 space-y-6">
              {/* Claims */}
              <Module icon={Leaf} title="A. Claim Detection" subtitle="Environmental · Social · Health · Carbon · Risky">
                {result.claims.length === 0 ? (
                  <Empty text="No marketing claims detected on this product." />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.claims.map((c, i) => (
                      <span key={i} className={`px-3 py-1.5 rounded-full border text-xs font-medium capitalize ${categoryColor[c.category]}`}>
                        {c.text} <span className="opacity-60 ml-1">· {c.category}</span>
                      </span>
                    ))}
                  </div>
                )}
              </Module>

              {/* Ingredients */}
              <Module icon={AlertTriangle} title="B. Ingredient Risk Detection" subtitle="High · Moderate · Safe markers">
                {result.riskIngredients.length === 0 ? (
                  <Empty text="No flagged ingredients found." />
                ) : (
                  <ul className="space-y-2">
                    {result.riskIngredients.map((r, i) => (
                      <li key={i} className="flex items-center justify-between rounded-xl border border-border p-3">
                        <div className="flex items-center gap-3">
                          {r.level === "safe" ? <CheckCircle2 className="h-4 w-4 text-success" /> :
                           r.level === "moderate" ? <AlertTriangle className="h-4 w-4 text-warning" /> :
                           <AlertTriangle className="h-4 w-4 text-destructive" />}
                          <div>
                            <div className="font-medium text-sm">{r.name}</div>
                            <div className="text-xs text-muted-foreground">{r.note}</div>
                          </div>
                        </div>
                        <Badge variant={r.level === "safe" ? "secondary" : r.level === "moderate" ? "outline" : "destructive"} className="capitalize">
                          {r.level}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Module>

              {/* Certifications */}
              <Module icon={ShieldCheck} title="C. Certification Verification" subtitle="Indian + Global standards">
                {result.certifications.length === 0 ? (
                  <Empty text="No recognized certifications declared." />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {result.certifications.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/30 p-3">
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                        <div>
                          <div className="font-medium text-sm">{c.name}</div>
                          <div className="text-xs text-muted-foreground capitalize">{c.region}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Module>

              {/* Greenwashing */}
              <Module icon={Sparkles} title="D. Greenwashing Detection" subtitle="Vague claims · No proof · Misleading wording">
                {result.greenwashingAlerts.length === 0 ? (
                  <Empty text="No greenwashing patterns detected. ✨" />
                ) : (
                  <ul className="space-y-2">
                    {result.greenwashingAlerts.map((a, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-xl bg-warning/10 border border-warning/30 p-3 text-sm">
                        <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                        <div>
                          <div className="font-medium">{a.message}</div>
                          <div className="text-xs text-muted-foreground capitalize">{a.type.replace("_", " ")}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Module>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}

function Row({ label, value, mono, small }: { label: string; value: string; mono?: boolean; small?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 ${mono ? "font-mono" : ""} ${small ? "text-xs" : "text-sm"}`}>{value}</dd>
    </div>
  );
}
function Module({ icon: Icon, title, subtitle, children }: any) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-start gap-3 mb-4">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="h-5 w-5" /></div>
        <div>
          <h3 className="font-serif text-lg font-semibold leading-tight">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground text-center">{text}</div>;
}
