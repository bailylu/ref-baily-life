INSERT INTO categories (name, description, sort_order)
VALUES ('大陆银行卡办理', '大陆银行卡、客户经理对接', 25)
ON CONFLICT(name) DO UPDATE SET
  description = excluded.description,
  sort_order = excluded.sort_order,
  updated_at = CURRENT_TIMESTAMP;

UPDATE sites
SET catelog = '大陆银行卡办理',
    category = '大陆银行卡办理',
    hidden = 0,
    reminder_qr = CASE WHEN id IN (12, 13) THEN '1' ELSE reminder_qr END,
    updated_at = CURRENT_TIMESTAMP
WHERE id IN (12, 13, 14)
   OR name IN ('民生银行百夫长白金/黑金办理', '农业银行办理', '兴业银行团办+我');

UPDATE sites
SET url = '/cib-credit-card',
    updated_at = CURRENT_TIMESTAMP
WHERE name = '兴业银行团办+我';

INSERT INTO sites
  (id, name, url, logo, catelog, description, sort_order, hidden, category, tags, featured, reminder_qr, tutorial_url)
VALUES
  (68, '中信银行信用卡', '/citic-credit-card', 'https://www.citicbank.com/favicon.ico',
   '大陆银行卡办理', '', 100, 0, '大陆银行卡办理', '["中国","信用卡"]', 0, '', '')
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  url = excluded.url,
  logo = excluded.logo,
  catelog = excluded.catelog,
  description = excluded.description,
  sort_order = excluded.sort_order,
  hidden = excluded.hidden,
  category = excluded.category,
  tags = excluded.tags,
  featured = excluded.featured,
  reminder_qr = excluded.reminder_qr,
  tutorial_url = excluded.tutorial_url,
  updated_at = CURRENT_TIMESTAMP;
