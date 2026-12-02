BEGIN;

CREATE TABLE IF NOT EXISTS njoftimet (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kerkesa_id INTEGER NOT NULL REFERENCES kerkesat(id) ON DELETE CASCADE,
  marresi_id TEXT NOT NULL REFERENCES profilet(github_id),
  lloji TEXT NOT NULL CHECK (lloji = 'pranuar'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_at TIMESTAMPTZ,
  UNIQUE (kerkesa_id, lloji)
);

CREATE INDEX IF NOT EXISTS njoftimet_marresi_id_idx ON njoftimet (marresi_id, id DESC);

CREATE OR REPLACE FUNCTION njofto_pranimin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO njoftimet (kerkesa_id, marresi_id, lloji)
  VALUES (NEW.id, NEW.udhetari_id, 'pranuar')
  ON CONFLICT (kerkesa_id, lloji) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS njofto_pranimin ON kerkesat;
CREATE TRIGGER njofto_pranimin
AFTER UPDATE OF statusi ON kerkesat
FOR EACH ROW WHEN (OLD.statusi IS DISTINCT FROM NEW.statusi AND NEW.statusi = 'pranuar')
EXECUTE FUNCTION njofto_pranimin();

COMMIT;
