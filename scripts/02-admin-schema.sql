-- Adding admin roles and pricing configuration tables
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';

CREATE TABLE IF NOT EXISTS public.pricing_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value_amount INTEGER NOT NULL, -- in cents
  currency TEXT DEFAULT 'usd',
  stripe_price_id TEXT,
  label TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed initial pricing
INSERT INTO public.pricing_config (key, value_amount, stripe_price_id, label)
VALUES ('seo_upsell', 4900, 'price_1SijjGIrDbMk6X6FJb8OAGSR', 'Professional Video SEO')
ON CONFLICT (key) DO NOTHING;

-- RLS for pricing_config
ALTER TABLE public.pricing_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view pricing" ON public.pricing_config FOR SELECT USING (true);
CREATE POLICY "Only admins can manage pricing" ON public.pricing_config 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
