UPDATE sites
SET category = '海外银行开户',
    catelog = '海外银行开户',
    updated_at = CURRENT_TIMESTAMP
WHERE id IN (1, 2)
   OR category = '返现购物'
   OR catelog IN ('返现购物', '返现网站');

DELETE FROM categories
WHERE name = '返现购物';
