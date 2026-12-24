-- Osobe i timovi banaka iz stare baze, za rad na lokalnoj ili zajedničkoj testnoj bazi. Samo čita; ništa ne mijenja.
-- Pravi email, telefon, datum rođenja, spol i lozinka se ne izvoze; email je zamijenjen testnim.
-- Izvoze se samo aktivne osobe s prijavom od 1.1.2026. i ulogom asistenta, koordinatora, voditelja ili savjetnika.
-- Ostali se samo broje.
-- Rezultat je jedan red s jednom kolonom (JSON). Sačuvaj ga u fajl izvan projekta: sadrži imena i prezimena.
WITH assignments AS (
  SELECT
    assignment.user_id,
    assignment.youth_bank_id,
    assignment.year,
    -- Dodjele iz 2024. nemaju upisanu ulogu; čita se iz pozicije, istim redom kao u starom kodu.
    coalesce(
      assignment.permission_type,
      CASE
        WHEN lower(assignment.position) LIKE '%koordinator%' THEN 'ob_koordinator'
        WHEN lower(assignment.position) LIKE '%savjetni%' THEN 'ob_savjetnik'
        WHEN lower(assignment.position) LIKE '%voditelj%' THEN 'ob_voditelj'
        WHEN lower(assignment.position) LIKE '%asistent%' THEN 'ob_asistent'
        WHEN lower(assignment.position) LIKE '%odbora%' THEN 'ob_committee_member'
        ELSE 'nepoznato'
      END
    ) AS role
  FROM ob_committee_assignments AS assignment
),
people AS (
  SELECT
    id,
    -- Ko je u polje za ime upisao email, ostaje bez imena, da pravi email ne izađe.
    CASE WHEN name LIKE '%@%' THEN NULL ELSE name END AS name,
    'osoba-' || id || '@example.com' AS email,
    CASE
      WHEN status IS DISTINCT FROM 'active' OR deleted_at IS NOT NULL THEN 'nije_aktivna'
      WHEN last_login_at >= '2026-01-01' THEN 'izvozi_se'
      -- Vrijeme prijave se upisuje samo uz lozinku, a sesija se produžava bez upisa.
      WHEN EXISTS (
        SELECT 1
        FROM refresh_tokens AS token
        WHERE token.user_id = users.id AND token.rotated_at IS NULL AND token.expires_at > now()
      ) THEN 'bez_prijave_ali_ima_sesiju'
      ELSE 'bez_prijave_u_2026'
    END AS outcome
  FROM users
),
team AS (
  SELECT assignments.*, people.outcome
  FROM assignments
  JOIN people ON people.id = assignments.user_id
  WHERE assignments.role IN ('ob_asistent', 'ob_koordinator', 'ob_voditelj', 'ob_savjetnik')
)
SELECT json_build_object(
  'people', (
    SELECT coalesce(json_agg(json_build_object('id', id, 'name', name, 'email', email) ORDER BY id), '[]'::json)
    FROM people
    WHERE outcome = 'izvozi_se' AND id IN (SELECT user_id FROM team)
  ),
  'team', (
    SELECT coalesce(
      json_agg(
        json_build_object('user_id', user_id, 'youth_bank_id', youth_bank_id, 'year', year, 'role', role)
        ORDER BY year, youth_bank_id, user_id
      ),
      '[]'::json
    )
    FROM team
    WHERE outcome = 'izvozi_se'
  ),
  -- Koliko osoba iz timova se izvozi, a koliko ne i zašto.
  'people_counts', (
    SELECT coalesce(json_object_agg(counted.outcome, counted.total), '{}'::json)
    FROM (SELECT outcome, count(DISTINCT user_id) AS total FROM team GROUP BY outcome) AS counted
  ),
  -- Dodjele svih osoba po ulozi, i onih uloga koje se ne izvoze.
  'role_counts', (
    SELECT coalesce(json_object_agg(counted.role, counted.total), '{}'::json)
    FROM (SELECT role, count(*) AS total FROM assignments GROUP BY role) AS counted
  )
) AS ljudi;
