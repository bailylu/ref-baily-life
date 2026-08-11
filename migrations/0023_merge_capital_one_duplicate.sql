-- Capital One 支票账户有两条重复记录，只是邀请链接不同：
--   id 10  i.capitalone.com/GXO7y474s（保留，排序靠前、描述更完整）
--   id 19  i.capitalone.com/GdwQLkx0Z（隐藏）
-- 把 19 独有的「开户奖励」标签并入 10；19 先隐藏不删除，确认无误后再清理。

UPDATE sites
SET tags = '["美国","开户奖励","储蓄卡","注意条件"]',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 10;

UPDATE sites
SET hidden = 1,
    updated_at = CURRENT_TIMESTAMP
WHERE id = 19;
