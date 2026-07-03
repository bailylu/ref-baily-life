ALTER TABLE ref_users ADD COLUMN clerk_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ref_users_clerk_id ON ref_users(clerk_id);
