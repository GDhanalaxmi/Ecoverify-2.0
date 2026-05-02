import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/30">
      <div className="editorial-container py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="grid h-9 w-9 place-items-center rounded-xl gradient-hero">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-semibold">EcoVerify 2.0</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Rule-based product verification. We scan barcodes, decode claims,
            verify certifications and surface greenwashing — no AI, no guesswork.
          </p>
        </div>
        <div>
          <h4 className="font-serif text-sm font-semibold mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/verify" className="hover:text-foreground transition-smooth">Verify</Link></li>
            <li><Link to="/dashboard" className="hover:text-foreground transition-smooth">Dashboard</Link></li>
            <li><Link to="/admin" className="hover:text-foreground transition-smooth">Admin</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-serif text-sm font-semibold mb-3">Sources</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>OpenFoodFacts</li>
            <li>GS1 Registry</li>
            <li>India Products Dataset</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} EcoVerify. Built for transparency.
      </div>
    </footer>
  );
}
