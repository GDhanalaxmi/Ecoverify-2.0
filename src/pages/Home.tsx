import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ScanLine, ArrowRight, Sparkles, ShieldCheck, Leaf, BarChart3, FlaskConical, Award, AlertTriangle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BarcodeScanner from "@/components/BarcodeScanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { INDIA_PRODUCTS } from "@/lib/products";

export default function Home() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);

  const submit = (value: string) => {
    const v = value.trim();
    if (!v) { toast.error("Enter a barcode first"); return; }
    navigate(`/verify?code=${encodeURIComponent(v)}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 gradient-leaf" />
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary-glow/20 blur-3xl -z-10" />
        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl -z-10" />

        <div className="editorial-container py-20 md:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium backdrop-blur">
              <Sparkles className="h-3 w-3 text-primary" />
              Rule-based · No AI · 100% Transparent
            </div>
            <h1 className="mt-6 font-serif text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-balance">
              Verify what's <em className="text-primary not-italic">truly</em> sustainable.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              Scan any product barcode. EcoVerify decodes claims, validates certifications,
              and exposes greenwashing — instantly, with a transparent trust score.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-success" /> 2M+ products</div>
              <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-primary" /> 13 certifications</div>
              <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-warning" /> Greenwashing alerts</div>
            </div>
          </div>

          {/* SCAN CARD */}
          <div className="animate-scale-in" id="scan">
            <div className="rounded-3xl bg-card shadow-card border border-border p-6 md:p-8">
              <div className="flex items-center gap-2 mb-1">
                <ScanLine className="h-5 w-5 text-primary" />
                <h3 className="font-serif text-2xl font-semibold">Scan a product</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-6">Use your camera or paste a barcode below.</p>

              <Button onClick={() => setScanning(true)} className="w-full h-14 rounded-2xl text-base gap-2 gradient-hero shadow-glow hover:opacity-95">
                <Camera className="h-5 w-5" /> Open Camera Scanner
              </Button>

              <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
                <div className="flex-1 h-px bg-border" /> or enter manually <div className="flex-1 h-px bg-border" />
              </div>

              <form onSubmit={(e) => { e.preventDefault(); submit(code); }} className="flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. 737628064502" className="h-12 rounded-xl text-base" inputMode="numeric" />
                <Button type="submit" size="lg" className="h-12 rounded-xl px-5">
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </form>

              <div className="mt-6">
                <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Try a sample</div>
                <div className="flex flex-wrap gap-2">
                  {INDIA_PRODUCTS.slice(0, 4).map((p) => (
                    <button key={p.barcode} onClick={() => submit(p.barcode)}
                      className="text-xs px-3 py-1.5 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-smooth">
                      {p.brand}
                    </button>
                  ))}
                  <button onClick={() => submit("737628064502")}
                    className="text-xs px-3 py-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary-glow transition-smooth">
                    Demo: Choco Bar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="editorial-container py-20">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-primary font-medium mb-3">How it works</div>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight">Four steps to truth.</h2>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { i: ScanLine, t: "Scan", d: "Camera scan or manual barcode entry powered by GS1 + OpenFoodFacts." },
            { i: FlaskConical, t: "Decode", d: "Rule-based engine extracts every claim and ingredient." },
            { i: Award, t: "Verify", d: "Cross-checks 8 Indian + 5 global certifications." },
            { i: BarChart3, t: "Score", d: "Get a trust score from 0–100 with full breakdown." },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-6 shadow-soft hover:shadow-card transition-smooth">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary mb-4">
                <s.i className="h-5 w-5" />
              </div>
              <div className="text-xs text-muted-foreground mb-1">Step {i + 1}</div>
              <div className="font-serif text-xl font-semibold mb-2">{s.t}</div>
              <p className="text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="editorial-container py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary font-medium mb-3">Features</div>
            <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-balance">
              Built for skeptical shoppers.
            </h2>
            <p className="mt-6 text-muted-foreground max-w-md">
              Every label, every certificate, every vague claim — checked against real rules,
              not opinions.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { i: Leaf, t: "Claim Detection", d: "Environmental, social, health & carbon claims." },
              { i: AlertTriangle, t: "Risk Ingredients", d: "High & moderate risk additives flagged." },
              { i: ShieldCheck, t: "Certifications", d: "FSSAI, ISI, AGMARK, Fairtrade, USDA + more." },
              { i: Sparkles, t: "Greenwashing", d: "Vague, unproven & misleading claims exposed." },
            ].map((f, i) => (
              <div key={i} className="rounded-2xl bg-secondary/50 p-5 hover:bg-secondary transition-smooth">
                <f.i className="h-5 w-5 text-primary mb-3" />
                <div className="font-medium mb-1">{f.t}</div>
                <p className="text-sm text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      {scanning && (
        <BarcodeScanner onClose={() => setScanning(false)} onDetected={(c) => { setScanning(false); submit(c); }} />
      )}
    </div>
  );
}
