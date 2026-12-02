BEGIN;

CREATE TABLE IF NOT EXISTS kerkesat (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  udhetimi_id TEXT NOT NULL REFERENCES udhetimet(id),
  udhetari_id TEXT NOT NULL REFERENCES profilet(github_id),
  statusi TEXT NOT NULL DEFAULT 'ne_pritje'
    CHECK (statusi IN ('ne_pritje', 'pranuar')),
  UNIQUE (udhetimi_id, udhetari_id)
);

CREATE OR REPLACE FUNCTION prano_kerkesen(
  p_udhetimi TEXT, p_kerkesa INTEGER, p_shoferi TEXT
) RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  vendet INTEGER;
  gjendja TEXT;
BEGIN
  -- Ky bllokim serializon pranimet për të njëjtin udhëtim.
  SELECT u.vende INTO vendet
  FROM udhetimet u
  JOIN profilet p ON p.github_id = u.shofer_id
  WHERE u.id = p_udhetimi AND u.shofer_id = p_shoferi AND p.roli = 'shofer'
  FOR UPDATE OF u;

  IF NOT FOUND THEN RETURN 'ndaluar'; END IF;

  SELECT k.statusi INTO gjendja FROM kerkesat k
  WHERE k.id = p_kerkesa AND k.udhetimi_id = p_udhetimi;

  IF NOT FOUND THEN RETURN 'mungon'; END IF;
  IF gjendja = 'pranuar' THEN RETURN 'pranuar'; END IF;
  IF vendet = 0 THEN RETURN 'plot'; END IF;

  UPDATE kerkesat SET statusi = 'pranuar' WHERE id = p_kerkesa;
  UPDATE udhetimet SET vende = vende - 1 WHERE id = p_udhetimi;

  RETURN 'pranuar';
END;
$$;

COMMIT;
