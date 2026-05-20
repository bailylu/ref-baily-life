-- Rename existing "银行开户" → "海外银行开户" and add new "中国大陆银行开户" category.

UPDATE categories
SET name = '海外银行开户',
    description = '海外银行账户、支票账户、开户奖励',
    updated_at = CURRENT_TIMESTAMP
WHERE name = '银行开户';

INSERT OR IGNORE INTO categories (name, description, sort_order) VALUES
('中国大陆银行开户', '中国大陆银行卡办理，客户经理一对一对接', 25);

UPDATE sites SET catelog = '海外银行开户' WHERE catelog = '银行开户';
UPDATE sites SET category = '海外银行开户' WHERE category = '银行开户';

INSERT OR IGNORE INTO sites
  (name, url, logo, catelog, description, sort_order, hidden, category, tags, featured, reminder_qr, tutorial_url)
VALUES
  ('中国大陆银行办卡', '/cn-banks', '', '中国大陆银行开户',
   '中信、兴业、汇丰、渣打、星展、民生、农业等，客户经理一对一对接',
   1, 0, '中国大陆银行开户',
   '["中国","信用卡","客户经理"]', 1, '', '');
