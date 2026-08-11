-- 邀请链接常有名额上限，需要备用链接。
-- 给 sites 加 alt_url：填了以后卡片会显示「链接 1 / 链接 2」两个入口。
-- Capital One（id 10）恢复此前合并掉的第二个邀请链接（原 id 19 的 GdwQLkx0Z）。

ALTER TABLE sites ADD COLUMN alt_url TEXT DEFAULT '';

UPDATE sites
SET alt_url = 'https://i.capitalone.com/GdwQLkx0Z',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 10;
