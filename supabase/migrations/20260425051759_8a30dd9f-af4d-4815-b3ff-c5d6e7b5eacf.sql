
CREATE TABLE public.scan_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_name TEXT NOT NULL,
  brand TEXT,
  barcode TEXT,
  category TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Moderate',
  claims JSONB DEFAULT '[]'::jsonb,
  risk_ingredients JSONB DEFAULT '[]'::jsonb,
  certifications JSONB DEFAULT '[]'::jsonb,
  greenwashing_alerts JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own scans" ON public.scan_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users insert own scans" ON public.scan_history
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own scans" ON public.scan_history
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_scan_history_user ON public.scan_history(user_id, created_at DESC);
