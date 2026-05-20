INSERT INTO categories (name, description, sort_order)
VALUES ('大陆银行卡办理', '大陆银行卡、客户经理对接', 25)
ON CONFLICT(name) DO UPDATE SET
  description = excluded.description,
  sort_order = excluded.sort_order,
  updated_at = CURRENT_TIMESTAMP;
