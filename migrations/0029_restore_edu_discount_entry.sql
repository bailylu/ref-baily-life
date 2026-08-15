-- 恢复该入口，改用中性名称「教育优惠」
--
-- 0028 把 id 53 整条删掉了，超出 NOTION 商标投诉要求的范围。投诉针对的是
-- 商标本身：去掉名称、Logo 和官网截图即可，入口可以保留。这里用中性名称
-- 和自制图标（折扣标签图形，非任何品牌标识）重新插入。

INSERT INTO sites (id, name, url, logo, catelog, description, sort_order, hidden, category, tags, featured)
VALUES (53, '教育优惠', 'huiyuan.baily.life', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJkIiB4MT0iOCIgeTE9IjEwIiB4Mj0iNTgiIHkyPSI1NCI+PHN0b3Agc3RvcC1jb2xvcj0iIzhiN2NmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzRjM2ZkNiIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgcng9IjE2IiBmaWxsPSJ1cmwoI2QpIi8+PHBhdGggZD0iTTMzIDEzSDIwYTcgNyAwIDAgMC03IDd2MTNhNSA1IDAgMCAwIDEuNDYgMy41NGwxNiAxNmE1IDUgMCAwIDAgNy4wOCAwbDEyLjUtMTIuNWE1IDUgMCAwIDAgMC03LjA4bC0xNi0xNkE1IDUgMCAwIDAgMzMgMTNaIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iNCIgZmlsbD0iIzRjM2ZkNiIvPjxwYXRoIGQ9Ik0zMCA0Mi41IDQyLjUgMzAiIHN0cm9rZT0iIzRjM2ZkNiIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSIzMSIgY3k9IjMzIiByPSIyLjYiIGZpbGw9IiM0YzNmZDYiLz48Y2lyY2xlIGN4PSI0MS41IiBjeT0iNDMuNSIgcj0iMi42IiBmaWxsPSIjNGMzZmQ2Ii8+PC9zdmc+', '虚拟产品', '', 52, 0, '数字服务与好物', '["数字服务"]', 0);
