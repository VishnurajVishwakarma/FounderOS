-- Create custom types
CREATE TYPE plan_type AS ENUM ('free', 'pro', 'team');
CREATE TYPE industry_type AS ENUM ('SaaS', 'marketplace', 'D2C', 'other');
CREATE TYPE stage_type AS ENUM ('pre-seed', 'seed', 'series-a');
CREATE TYPE revenue_type AS ENUM ('subscription', 'one-time', 'usage-based');
CREATE TYPE expense_category AS ENUM ('payroll', 'infra', 'marketing', 'ops', 'other');
CREATE TYPE expense_type AS ENUM ('recurring', 'one-time');
CREATE TYPE scenario_type AS ENUM ('base', 'bull', 'bear');
CREATE TYPE alert_type AS ENUM ('runway', 'churn', 'ltv_cac', 'milestone', 'anomaly');
CREATE TYPE severity_type AS ENUM ('info', 'warning', 'danger');

-- Users table
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  plan plan_type DEFAULT 'free',
  stripe_customer_id TEXT
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Startups table
CREATE TABLE public.startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry industry_type,
  stage stage_type,
  founded_month DATE,
  currency TEXT DEFAULT 'INR',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own startups" ON public.startups FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own startups" ON public.startups FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own startups" ON public.startups FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own startups" ON public.startups FOR DELETE USING (auth.uid() = user_id);

-- Revenue Streams
CREATE TABLE public.revenue_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type revenue_type NOT NULL,
  amount NUMERIC DEFAULT 0,
  unit_count INTEGER DEFAULT 0,
  growth_rate_pct NUMERIC DEFAULT 0,
  churn_rate_pct NUMERIC DEFAULT 0,
  start_month DATE
);

ALTER TABLE public.revenue_streams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access own revenue streams" ON public.revenue_streams 
  FOR ALL USING (startup_id IN (SELECT id FROM public.startups WHERE user_id = auth.uid()));

-- Expenses
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category expense_category NOT NULL,
  type expense_type NOT NULL,
  amount NUMERIC DEFAULT 0,
  growth_rate_pct NUMERIC DEFAULT 0,
  start_month DATE,
  end_month DATE
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access own expenses" ON public.expenses 
  FOR ALL USING (startup_id IN (SELECT id FROM public.startups WHERE user_id = auth.uid()));

-- Team Members
CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  monthly_salary NUMERIC DEFAULT 0,
  overhead_pct NUMERIC DEFAULT 15,
  start_month DATE,
  end_month DATE
);

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access own team members" ON public.team_members 
  FOR ALL USING (startup_id IN (SELECT id FROM public.startups WHERE user_id = auth.uid()));

-- Simulations
CREATE TABLE public.simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  scenario scenario_type NOT NULL,
  month DATE NOT NULL,
  cash_balance NUMERIC DEFAULT 0,
  mrr NUMERIC DEFAULT 0,
  burn_rate NUMERIC DEFAULT 0,
  runway_months NUMERIC DEFAULT 0,
  churn_rate_pct NUMERIC DEFAULT 0,
  cac NUMERIC DEFAULT 0,
  ltv NUMERIC DEFAULT 0,
  ltv_cac_ratio NUMERIC DEFAULT 0,
  gross_margin_pct NUMERIC DEFAULT 0,
  computed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(startup_id, scenario, month)
);

ALTER TABLE public.simulations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access own simulations" ON public.simulations 
  FOR ALL USING (startup_id IN (SELECT id FROM public.startups WHERE user_id = auth.uid()));

-- Alerts
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  type alert_type NOT NULL,
  severity severity_type NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access own alerts" ON public.alerts 
  FOR ALL USING (startup_id IN (SELECT id FROM public.startups WHERE user_id = auth.uid()));

-- Trigger to automatically create a user profile when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
