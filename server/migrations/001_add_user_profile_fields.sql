-- Run once against an existing WarmthLink database.
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization VARCHAR(180);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(120);
