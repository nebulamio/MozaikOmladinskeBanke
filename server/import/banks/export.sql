-- Podaci o bankama iz stare baze, za `npm run import:banks`. Samo čita; ništa ne mijenja.
-- Stara vremena su bez zone; čitaju se kao UTC.
-- Rezultat je jedan red s jednom kolonom (JSON). Sačuvaj ga u fajl izvan projekta: sadrži imena, telefone i emailove.
SELECT json_build_object(
  'banks', (
    SELECT coalesce(json_agg(bank ORDER BY bank.id), '[]'::json)
    FROM (
      SELECT
        id, name, slug, prefix, ob_id, status, foundation_year, address,
        package, description, protocol_oog, date_oog, protocol_fm, date_fm,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
        to_char(updated_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
      FROM youth_banks
    ) AS bank
  ),
  'years', (
    SELECT coalesce(json_agg(bank_year ORDER BY bank_year.id), '[]'::json)
    FROM (
      SELECT
        id, youth_bank_id, year,
        package, description, protocol_oog, date_oog, protocol_fm, date_fm,
        mayor_name, mayor_phone, mayor_email, rep_position,
        grants_projects_count, min_grant_amount, max_grant_amount,
        grants_micro_basic_count, min_grant_amount_micro, max_grant_amount_micro,
        budget_program_oog, budget_projects_oog, budget_micro_oog_total,
        budget_program_fm, budget_projects_fm, budget_micro_fm_total,
        budget_program_total, budget_projects_total, budget_micro_total,
        budget_total_oog, budget_total_mozaik, budget_total_bank,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
        to_char(updated_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
      FROM youth_bank_years
    ) AS bank_year
  )
) AS banke;
