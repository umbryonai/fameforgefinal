-- ============================================================
-- FAMEFORGE — Setup Supabase
-- Ejecuta esto en: supabase.com → SQL Editor → New Query
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  albion_nick TEXT,
  server      TEXT DEFAULT 'América',
  is_pro      BOOLEAN DEFAULT FALSE,       -- true cuando pague con Stripe
  stripe_id   TEXT,                        -- ID del customer en Stripe
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (NEW.id) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE IF NOT EXISTS public.guilds (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  tag            TEXT NOT NULL,
  description    TEXT,
  server         TEXT DEFAULT 'América',
  members_count  INT  DEFAULT 1,
  kills          INT  DEFAULT 0,
  deaths         INT  DEFAULT 0,
  fame           TEXT DEFAULT '0',
  rank           INT  DEFAULT 999,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.guild_members (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guild_id    UUID REFERENCES public.guilds(id) ON DELETE CASCADE,
  albion_nick TEXT NOT NULL,
  role        TEXT DEFAULT 'DPS',
  ip          INT  DEFAULT 1300,
  kills       INT  DEFAULT 0,
  deaths      INT  DEFAULT 0,
  fame        TEXT DEFAULT '0M',
  online      BOOL DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sessions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content          TEXT,
  role             TEXT,
  zone             TEXT,
  fame_gained      BIGINT DEFAULT 0,
  silver_gained    BIGINT DEFAULT 0,
  fame_per_hour    BIGINT DEFAULT 0,
  silver_per_hour  BIGINT DEFAULT 0,
  kills            INT    DEFAULT 0,
  duration         INT    DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.favorites (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- RLS
ALTER TABLE public.profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guilds        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guild_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites     ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_own"  ON public.profiles     FOR ALL USING (auth.uid() = id);
CREATE POLICY "guilds_own"    ON public.guilds        FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "members_own"   ON public.guild_members FOR ALL
  USING (guild_id IN (SELECT id FROM public.guilds WHERE owner_id = auth.uid()));
CREATE POLICY "sessions_own"  ON public.sessions      FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "favorites_own" ON public.favorites     FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- CONFIGURAR STRIPE (después de conectar Stripe a Supabase):
-- Cuando un usuario pague, actualiza is_pro = true:
--   UPDATE profiles SET is_pro = true WHERE stripe_id = 'cus_xxx';
-- ============================================================
