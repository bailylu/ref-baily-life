-- 海外客户经理合作业务：新增星展、Chase 两条开户入口。
-- 与汇丰(id 3)、渣打(id 4) 同构：url 留空，靠描述里的微信引导客户经理对接。
-- 地区与个人/公司维度用 tags 表达，方便首页按标签检索。

INSERT INTO sites (name, url, logo, catelog, description, sort_order, hidden, category, tags, featured)
VALUES
  (
    '星展银行开户',
    '',
    '',
    '海外银行开户',
    '星展（DBS）大陆、香港、新加坡账户开户，➕izandiy 或 bailylu 微信，客户经理一对一指导。',
    4,
    0,
    '海外银行开户',
    '["中国","香港","新加坡","储蓄卡"]',
    0
  ),
  (
    'Chase 摩根大通开户',
    '',
    '',
    '海外银行开户',
    '美国 Chase 个人账户与公司账户开户，➕izandiy 或 bailylu 微信，客户经理协助办理。',
    5,
    0,
    '海外银行开户',
    '["美国","个人开户","公司开户","储蓄卡"]',
    0
  );
