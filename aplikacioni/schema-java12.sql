BEGIN;

CREATE OR REPLACE FUNCTION prano_kerkesen(
  p_udhetimi TEXT, p_kerkesa INTEGER, p_shoferi TEXT
) RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  vendet INTEGER;
  gjendja TEXT;
BEGIN
  -- Veprimet për të njëjtin udhëtim marrin bllokimet në të njëjtin rend.
  SELECT u.vende INTO vendet
  FROM udhetimet u
  JOIN profilet p ON p.github_id = u.shofer_id
  WHERE u.id = p_udhetimi AND u.shofer_id = p_shoferi AND p.roli = 'shofer'
  FOR UPDATE OF u;

  IF NOT FOUND THEN RETURN 'ndaluar'; END IF;

  SELECT k.statusi INTO gjendja
  FROM kerkesat k
  WHERE k.id = p_kerkesa AND k.udhetimi_id = p_udhetimi
  FOR UPDATE;

  IF NOT FOUND THEN RETURN 'mungon'; END IF;
  IF gjendja = 'pranuar' THEN RETURN 'pranuar'; END IF;
  IF vendet <= 0 THEN RETURN 'plot'; END IF;

  UPDATE udhetimet SET vende = vende - 1
  WHERE id = p_udhetimi AND vende > 0;
  IF NOT FOUND THEN RETURN 'plot'; END IF;

  UPDATE kerkesat SET statusi = 'pranuar'
  WHERE id = p_kerkesa AND udhetimi_id = p_udhetimi AND statusi = 'ne_pritje';
  IF NOT FOUND THEN
    -- Gabimi anulon edhe uljen e vendit në të njëjtin transaksion.
    RAISE EXCEPTION 'Statusi i kërkesës nuk u ruajt.';
  END IF;

  RETURN 'pranuar';
END;
$$;

COMMIT;
