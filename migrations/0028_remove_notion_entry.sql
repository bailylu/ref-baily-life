-- 移除 Notion 相关站点条目（id 53）
--
-- 背景：2026-08-15 Cloudflare 转来 Doppel Inc（Notion 品牌保护方）的商标侵权
-- 投诉（NOTION / USPTO 5091379），针对 vpn.314500.xyz。本站同一条目使用了
-- Notion 名称与官方图标为一个非授权代开入口引流，属于同一风险面，一并移除。
--
-- 0002_seed.sql 与 0006_sync_cloudflare_baseline.sql 里的对应 seed 行已一并删除，
-- 因此新建库不会再引入该条目；本迁移负责清理已经建好的库。

DELETE FROM sites WHERE id = 53;
