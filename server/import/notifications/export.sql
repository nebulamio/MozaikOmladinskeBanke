-- Šabloni obavijesti i izgled emaila iz stare baze. Samo čita; ništa ne mijenja.
-- Tekst se izvozi tačno kako piše. Šabloni u izradi i arhivirani se samo broje.
-- Rezultat je jedan red s jednom kolonom (JSON). Sačuvaj ga u fajl izvan projekta.
SELECT json_build_object(
  'templates', (
    SELECT coalesce(json_agg(template ORDER BY template.action, template.id), '[]'::json)
    FROM (
      SELECT
        id, name, action, recipients, trigger_statuses,
        subject, body_html, in_app_title, in_app_message, link
      FROM notification_templates
      WHERE status = 'active'
    ) AS template
  ),
  'template_counts', (
    SELECT coalesce(json_object_agg(counted.status, counted.total), '{}'::json)
    FROM (
      SELECT status, count(*) AS total
      FROM notification_templates
      GROUP BY status
    ) AS counted
  ),
  'email_settings', (
    SELECT row_to_json(settings)
    FROM (
      SELECT
        header_color, header_text_color, button_color, button_text_color, button_text,
        footer_text, footer_text_external, footer_text_account
      FROM notification_email_settings
      ORDER BY id
      LIMIT 1
    ) AS settings
  )
) AS obavijesti;
