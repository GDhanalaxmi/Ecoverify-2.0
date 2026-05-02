import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, Award, AlertTriangle, Leaf, Sparkles, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface ScanRow {
  id: string; product_name: string; brand: string | null; barcode: string | null; category: string | null;
  score: number; status: string; claims: any; risk_ingredients: any; certifications: any; greenwashing_alerts: any;
  created_at: string;
}

export default function Dashboard() {
  const [scans, setScans] = useState<ScanRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("scan_history").select("*").order("created_at", { ascending: false }).limit(20);
      setScans((data as any) || []);
      setLoading(false);
    })();
  }, []);

  const latest = scans[0];
  const avg = scans.length ? Math.round(scans.reduce((s, x) => s + x.score, 0) / scans.length) : 0;
  const safe = scans.filter((s) => s.score >= 80).length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="editorial-container py-10">
        <div className="text-xs uppercase tracking-widest text-primary font-medium mb-2">Dashboard</div>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight">Trust score breakdown</h1>
        <p className="text-muted-foreground mt-2">Live results from your most recent scan.</p>
      </section>

      <section className="editorial-container pb-10 flex-1 grid lg:grid-cols-3 gap-6">
        {/* Hero score */}
        {latest ? (
          <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-8 shadow-card relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full gradient-leaf blur-2xl" />
            <div className="relative">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Latest scan</div>
              <h2 className="font-serif text-3xl font-semibold">{latest.product_name}</h2>
              <div className="text-muted-foreground">{latest.brand} · {latest.category}</div>

              <div className="mt-8 flex items-end gap-6">
                <ScoreRing score={latest.score} />
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Status</div>
                  <div className={`mt-1 font-serif text-3xl font-semibold ${
                    latest.score >= 80 ? "text-success" : latest.score >= 60 ? "text-warning" : "text-destructive"
                  }`}>
                    {latest.score >= 80 ? "🟢" : latest.score >= 60 ? "🟡" : "🔴"} {latest.status}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                    {latest.score >= 80 ? "Strong sustainability profile. Trust this product." :
                     latest.score >= 60 ? "Good claims but contains risk ingredients or weak proof." :
                     "Multiple red flags. Consider safer alternatives."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-12 text-center">
            <Sparkles className="h-10 w-10 text-primary mx-auto mb-3" />
            <h3 className="font-serif text-2xl font-semibold mb-2">No scans yet</h3>
            <p className="text-muted-foreground mb-5">Scan your first product to see the dashboard.</p>
            <Link to="/"><Button className="rounded-xl">Scan a product <ArrowRight className="ml-1 h-4 w-4" /></Button></Link>
          </div>
        )}

        {/* Stats */}
        <div className="space-y-4">
          <StatCard icon={TrendingUp} label="Average score" value={`${avg}/100`} />
          <StatCard icon={CheckCircle2} label="Safe products" value={`${safe} of ${scans.length}`} />
          <StatCard icon={Award} label="Total scans" value={`${scans.length}`} />
        </div>

        {/* Detail breakdown */}
        {latest && (
          <>
            <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 shadow-soft">
              <h3 className="font-serif text-xl font-semibold mb-4">Score breakdown</h3>
              <BreakdownGrid claims={latest.claims} risks={latest.risk_ingredients} certs={latest.certifications} alerts={latest.greenwashing_alerts} />
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-5">
              <Section icon={Leaf} title="Detected Claims">
                {(latest.claims || []).length === 0 ? <Empty /> :
                  (latest.claims as any[]).slice(0, 6).map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> {c.text}</div>
                  ))}
              </Section>
              <Section icon={AlertTriangle} title="Risk Ingredients">
                {(latest.risk_ingredients || []).filter((r: any) => r.level !== "safe").length === 0 ? <Empty /> :
                  (latest.risk_ingredients as any[]).filter((r) => r.level !== "safe").map((r, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm"><AlertTriangle className="h-3.5 w-3.5 text-warning" /> {r.name}</div>
                  ))}
              </Section>
              <Section icon={Award} title="Certificates">
                {(latest.certifications || []).length === 0 ? <Empty /> :
                  (latest.certifications as any[]).map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> {c.name}</div>
                  ))}
              </Section>
              <Section icon={Sparkles} title="Greenwashing Alerts">
                {(latest.greenwashing_alerts || []).length === 0 ? <Empty /> :
                  (latest.greenwashing_alerts as any[]).slice(0, 4).map((a, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm"><AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5" /> {a.message}</div>
                  ))}
              </Section>
            </div>
          </>
        )}

        {!loading && scans.length > 1 && (
          <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h3 className="font-serif text-xl font-semibold mb-4">Recent scans</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {scans.slice(1, 7).map((s) => (
                <div key={s.id} className="rounded-2xl border border-border p-4 hover:shadow-soft transition-smooth">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-sm leading-tight">{s.product_name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{s.brand}</div>
                    </div>
                    <div className={`text-2xl font-serif font-semibold ${
                      s.score >= 80 ? "text-success" : s.score >= 60 ? "text-warning" : "text-destructive"
                    }`}>{s.score}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score));
  const color = score >= 80 ? "hsl(var(--success))" : score >= 60 ? "hsl(var(--warning))" : "hsl(var(--destructive))";
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
        <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * 264} 264`} className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-serif text-4xl font-semibold">{score}</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">/ 100</div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: any) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <Icon className="h-5 w-5 text-primary mb-3" />
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-serif text-3xl font-semibold mt-1">{value}</div>
    </div>
  );
}

function BreakdownGrid({ claims, risks, certs, alerts }: any) {
  const has = (cat: string) => (claims || []).some((c: any) => c.category === cat);
  const highRisks = (risks || []).filter((r: any) => r.level === "high").length;
  const modRisks = (risks || []).filter((r: any) => r.level === "moderate").length;
  const safeBonus = (risks || []).filter((r: any) => r.level === "safe").length;
  const items = [
    { label: "Environmental", val: has("environmental") ? 18 : 8, max: 20 },
    { label: "Social", val: has("social") ? 9 : 4, max: 10 },
    { label: "Health", val: has("health") ? 12 : 6, max: 15 },
    { label: "Carbon", val: has("carbon") ? 9 : 3, max: 10 },
    { label: "Certification", val: Math.min(15, (certs || []).length * 5), max: 15 },
    { label: "Ingredient Safety", val: Math.max(0, 10 - highRisks * 4 - modRisks * 2 + Math.min(2, safeBonus)), max: 10 },
    { label: "Greenwashing-Free", val: Math.max(0, 10 - (alerts || []).length * 3), max: 10 },
  ];
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {items.map((it, i) => (
        <div key={i}>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted-foreground">{it.label}</span>
            <span className="font-medium">{it.val}<span className="text-muted-foreground">/{it.max}</span></span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full gradient-hero rounded-full transition-all duration-700" style={{ width: `${(it.val / it.max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Section({ icon: Icon, title, children }: any) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-primary" />
        <div className="font-medium text-sm">{title}</div>
      </div>
      <div className="space-y-1.5 pl-6">{children}</div>
    </div>
  );
}
function Empty() { return <div className="text-xs text-muted-foreground">None</div>; }
