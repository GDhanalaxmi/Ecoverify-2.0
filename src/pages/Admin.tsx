import { useEffect, useMemo, useState } from "react";
import { Search, Trash2, BarChart3, AlertTriangle, TrendingUp } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const MOST_USED_CLAIMS = ["Organic", "Natural", "Eco Friendly", "Fair Trade"];
const MISLEADING_INDUSTRIES = ["Cosmetics", "Supplements", "Fast Fashion", "Snacks"];
const TOP_GREENWASHING = ["Fast Fashion", "Cosmetics", "Cleaning Products", "Food Packaging"];
const FREQUENT_BRANDS = ["Nestlé", "H&M", "Patanjali", "Dove"];

interface Row {
  id: string; product_name: string; brand: string | null; score: number; status: string; created_at: string;
}

export default function Admin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const { data } = await supabase.from("scan_history").select("id,product_name,brand,score,status,created_at").order("created_at", { ascending: false });
    setRows((data as any) || []);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return rows;
    const lq = q.toLowerCase();
    return rows.filter((r) => r.product_name.toLowerCase().includes(lq) || (r.brand || "").toLowerCase().includes(lq));
  }, [rows, q]);

  const remove = async (id: string) => {
    const { error } = await supabase.from("scan_history").delete().eq("id", id);
    if (error) { toast.error("Could not delete"); return; }
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Deleted");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="editorial-container py-10">
        <div className="text-xs uppercase tracking-widest text-primary font-medium mb-2">Admin</div>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight">Scan history & analytics</h1>
      </section>

      <section className="editorial-container pb-10 flex-1 grid lg:grid-cols-3 gap-6">
        {/* History */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card shadow-soft overflow-hidden">
          <div className="p-5 border-b border-border flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-semibold">Scan history</h2>
              <p className="text-xs text-muted-foreground">Your verified products.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product or brand…" className="pl-9 h-10 rounded-xl" />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">No scans yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/50 text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="text-left px-5 py-3">Product</th>
                    <th className="text-left px-5 py-3">Score</th>
                    <th className="text-left px-5 py-3 hidden sm:table-cell">Status</th>
                    <th className="text-left px-5 py-3 hidden md:table-cell">Date</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="border-t border-border hover:bg-muted/30 transition-smooth">
                      <td className="px-5 py-3">
                        <div className="font-medium">{r.product_name}</div>
                        <div className="text-xs text-muted-foreground">{r.brand}</div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`font-serif text-lg font-semibold ${
                          r.score >= 80 ? "text-success" : r.score >= 60 ? "text-warning" : "text-destructive"
                        }`}>{r.score}</span>
                      </td>
                      <td className="px-5 py-3 hidden sm:table-cell">
                        <Badge variant={r.score >= 80 ? "secondary" : r.score >= 60 ? "outline" : "destructive"}>{r.status}</Badge>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground hidden md:table-cell">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="px-5 py-3 text-right">
                        <Button variant="ghost" size="icon" onClick={() => remove(r.id)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Analytics */}
        <div className="space-y-5">
          <AnalyticsCard icon={TrendingUp} title="Most Used Claims" items={MOST_USED_CLAIMS} accent="bg-success/15 text-success" />
          <AnalyticsCard icon={AlertTriangle} title="Most Misleading Industries" items={MISLEADING_INDUSTRIES} accent="bg-warning/15 text-warning" />
          <AnalyticsCard icon={BarChart3} title="Top Greenwashing Industries" items={TOP_GREENWASHING} accent="bg-destructive/15 text-destructive" />
          <AnalyticsCard icon={TrendingUp} title="Frequently Discussed Brands" items={FREQUENT_BRANDS} accent="bg-primary/15 text-primary" />
        </div>
      </section>

      <Footer />
    </div>
  );
}

function AnalyticsCard({ icon: Icon, title, items, accent }: any) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="font-serif text-base font-semibold">{title}</h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((it: string, i: number) => (
          <span key={i} className={`text-xs px-2.5 py-1 rounded-full ${accent}`}>{it}</span>
        ))}
      </div>
    </div>
  );
}
