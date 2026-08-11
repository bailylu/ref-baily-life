-- 返利入口（id 2 Rakuten、id 1 TCB）已经由首页「不能错过的返利活动」大卡片固定展示，
-- 不需要再占分类列表的位置：这里把两条隐藏，并去掉 0022 恢复的「返现购物」分类。
-- 大卡片改用 listSitesByIds 单独取数，不受 hidden 影响。

UPDATE sites
SET hidden = 1,
    updated_at = CURRENT_TIMESTAMP
WHERE id IN (1, 2);

DELETE FROM categories
WHERE name = '返现购物';
