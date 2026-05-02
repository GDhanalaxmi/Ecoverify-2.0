import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) navigate("/", { replace: true });
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) navigate("/", { replace: true }); });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/`, data: { name } },
        });
        if (error) throw error;
        toast.success("Account created — you're in!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Visual */}
      <div className="hidden lg:flex relative gradient-hero text-primary-foreground p-12 flex-col justify-between overflow-hidden">
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="relative flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-foreground/15 backdrop-blur">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="font-serif text-xl font-semibold">EcoVerify 2.0</div>
        </div>
        <div className="relative">
          <h2 className="font-serif text-5xl font-semibold leading-tight max-w-md text-balance">
            Truth, scanned in seconds.
          </h2>
          <p className="mt-5 text-primary-foreground/85 max-w-md">
            Join thousands verifying sustainability claims, ingredient safety, and certifications —
            powered by transparent rules, not black-box AI.
          </p>
        </div>
        <div className="relative text-xs text-primary-foreground/70">
          © {new Date().getFullYear()} EcoVerify
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="grid h-10 w-10 place-items-center rounded-xl gradient-hero">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="font-serif text-xl font-semibold">EcoVerify 2.0</div>
          </div>

          <div className="text-xs uppercase tracking-widest text-primary font-medium mb-2">
            {mode === "signup" ? "Create account" : "Welcome back"}
          </div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight">
            {mode === "signup" ? "Start verifying." : "Sign in."}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {mode === "signup" ? "Free forever. No credit card." : "Pick up where you left off."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12 rounded-xl mt-1.5" placeholder="Jane Doe" />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-xl mt-1.5" placeholder="you@email.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="h-12 rounded-xl mt-1.5" placeholder="••••••••" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl gradient-hero shadow-glow text-base">
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {mode === "signup" ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signup" ? "Already have an account?" : "New to EcoVerify?"}{" "}
            <button onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="text-primary font-medium hover:underline">
              {mode === "signup" ? "Sign in" : "Create one"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
