-- Revert the inline homepage entry for CN banks (moved to top-nav link instead).
-- Keeps the "海外银行开户" rename from 0008.

DELETE FROM sites WHERE name = '中国大陆银行办卡' AND url = '/cn-banks';
DELETE FROM categories WHERE name = '中国大陆银行开户';
