-- ============================================================
-- HSE DSE Procurement – Schedule of Work App
-- Run this in the Supabase SQL editor (Dashboard > SQL Editor)
-- ============================================================

-- ── Enum types ───────────────────────────────────────────────
CREATE TYPE work_stream_type AS ENUM (
  'Strategic Procurement',
  'Compliance Improvement',
  'P2P',
  'Communications',
  'Ad Hoc'
);

CREATE TYPE status_type AS ENUM (
  'Not Started',
  'In Progress',
  'On Hold',
  'Complete',
  'Cancelled'
);

CREATE TYPE importance_type AS ENUM (
  'Low',
  'Medium',
  'High',
  'Flagship'
);

-- ── Staff ────────────────────────────────────────────────────
CREATE TABLE staff (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  grade       TEXT        NOT NULL,
  email       TEXT        NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── SOW Items ────────────────────────────────────────────────
CREATE SEQUENCE sow_item_number_seq START 1;

CREATE OR REPLACE FUNCTION generate_sow_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    NEW.id := 'DSE-' || TO_CHAR(NOW(), 'YYYY') || '-' ||
              LPAD(nextval('sow_item_number_seq')::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE sow_items (
  id                      TEXT            PRIMARY KEY,
  title                   TEXT            NOT NULL,
  description             TEXT,
  work_stream             work_stream_type NOT NULL,
  owner_id                UUID            REFERENCES staff(id) ON DELETE SET NULL,
  start_date              DATE,
  target_completion_date  DATE,
  status                  status_type     NOT NULL DEFAULT 'Not Started',
  importance              importance_type NOT NULL DEFAULT 'Medium',
  is_flagship             BOOLEAN         NOT NULL DEFAULT FALSE,
  contract_reference      TEXT,
  created_at              TIMESTAMPTZ     DEFAULT NOW(),
  updated_at              TIMESTAMPTZ     DEFAULT NOW()
);

CREATE TRIGGER set_sow_item_id
  BEFORE INSERT ON sow_items
  FOR EACH ROW EXECUTE FUNCTION generate_sow_id();

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sow_items_updated_at
  BEFORE UPDATE ON sow_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Strategic Procurement Detail ─────────────────────────────
-- risk_score is computed only when all six sub-scores are populated
CREATE TABLE strategic_procurement_detail (
  id                      UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_item_id             TEXT    NOT NULL REFERENCES sow_items(id) ON DELETE CASCADE UNIQUE,
  annual_value_estimate   NUMERIC,
  site_1                  TEXT,
  site_2                  TEXT,
  site_3                  TEXT,
  value_score             NUMERIC CHECK (value_score BETWEEN 1 AND 10),
  service_impact_score    NUMERIC CHECK (service_impact_score BETWEEN 1 AND 10),
  contract_expiry_score   NUMERIC CHECK (contract_expiry_score BETWEEN 1 AND 10),
  supplier_market_score   NUMERIC CHECK (supplier_market_score BETWEEN 1 AND 10),
  complexity_score        NUMERIC CHECK (complexity_score BETWEEN 1 AND 10),
  audit_exposure_score    NUMERIC CHECK (audit_exposure_score BETWEEN 1 AND 10),
  risk_score              NUMERIC GENERATED ALWAYS AS (
    CASE
      WHEN value_score IS NOT NULL
       AND service_impact_score IS NOT NULL
       AND contract_expiry_score IS NOT NULL
       AND supplier_market_score IS NOT NULL
       AND complexity_score IS NOT NULL
       AND audit_exposure_score IS NOT NULL
      THEN ROUND(
        (value_score + service_impact_score + contract_expiry_score +
         supplier_market_score + complexity_score + audit_exposure_score) / 6.0
      , 2)
      ELSE NULL
    END
  ) STORED
);

-- ── SOW Updates (audit trail) ────────────────────────────────
CREATE TABLE sow_updates (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_item_id     TEXT        NOT NULL REFERENCES sow_items(id) ON DELETE CASCADE,
  update_text     TEXT        NOT NULL,
  author_id       UUID        REFERENCES staff(id) ON DELETE SET NULL,
  status_at_time  TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── Row Level Security ───────────────────────────────────────
-- Permissive for development. Tighten these policies before going to production
-- by replacing USING (true) with auth-based predicates, e.g.:
--   USING (auth.uid() IS NOT NULL)
--   or ownership checks for write policies

ALTER TABLE staff                        ENABLE ROW LEVEL SECURITY;
ALTER TABLE sow_items                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategic_procurement_detail ENABLE ROW LEVEL SECURITY;
ALTER TABLE sow_updates                  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_staff"  ON staff  FOR SELECT USING (true);
CREATE POLICY "public_write_staff" ON staff  FOR ALL    USING (true) WITH CHECK (true);

CREATE POLICY "public_read_items"  ON sow_items  FOR SELECT USING (true);
CREATE POLICY "public_write_items" ON sow_items  FOR ALL    USING (true) WITH CHECK (true);

CREATE POLICY "public_read_sp"  ON strategic_procurement_detail  FOR SELECT USING (true);
CREATE POLICY "public_write_sp" ON strategic_procurement_detail  FOR ALL    USING (true) WITH CHECK (true);

CREATE POLICY "public_read_updates"  ON sow_updates  FOR SELECT USING (true);
CREATE POLICY "public_write_updates" ON sow_updates  FOR ALL    USING (true) WITH CHECK (true);

-- ── Seed: Sample staff ───────────────────────────────────────
-- Replace with real team data
INSERT INTO staff (name, grade, email) VALUES
  ('Alice Johnson',  'SEO', 'alice.johnson@hse.gov.uk'),
  ('Ben Carter',     'HEO', 'ben.carter@hse.gov.uk'),
  ('Clare Moss',     'G7',  'clare.moss@hse.gov.uk'),
  ('David Park',     'G6',  'david.park@hse.gov.uk');
