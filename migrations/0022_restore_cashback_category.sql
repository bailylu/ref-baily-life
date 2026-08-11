-- 0015 把返现网站并进了「海外银行开户」，导致该分类下混着 TCB 和 Rakuten。
-- 这里恢复「返现购物」分类，把这两条移回去，让银行分类只留真正的银行。
-- 首页「不能错过的返利活动」卡片按 id [2,1] 取数，不受分类影响。

INSERT OR IGNORE INTO categories (name, description, sort_order)
VALUES ('返现购物', '购物返利、消费返现', 10);

UPDATE sites
SET category = '返现购物',
    catelog = '返现购物',
    updated_at = CURRENT_TIMESTAMP
WHERE id IN (1, 2);
