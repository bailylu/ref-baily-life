-- 登录改用下一站的账号（邮箱验证码 / 微信），并加上 AI 管理推荐链接要用的表。
-- 只新增表，不改动 ref_users 和 sites 里的任何现有数据。

-- 下一站账号的内部 ID → 推荐站用户。一个推荐站用户可以挂多个（先用微信登录、后来又绑了邮箱）。
-- 不能用下一站的数字编号：账号合并或注销后，编号会重新分给别人。
CREATE TABLE IF NOT EXISTS ref_identities (
  nxt_uid TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ref_identities_user ON ref_identities(user_id);

-- 给 AI 用的钥匙，只存哈希，明文只在生成时显示一次。
CREATE TABLE IF NOT EXISTS ai_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL DEFAULT '',
  key_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_used_at TEXT
);

-- 推荐链接的每次改动（网页和 AI 都记），before / after 是整行 JSON，用来撤销。
CREATE TABLE IF NOT EXISTS site_changes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  site_id INTEGER NOT NULL,
  before_json TEXT,
  after_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 防止暴力猜管理密码。
CREATE TABLE IF NOT EXISTS rate_limits (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
