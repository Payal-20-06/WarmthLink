-- WarmthLink consolidated schema reconciliation
-- Run this ONCE against the existing `warmthlink` database using pgAdmin Query Tool.
-- Safe to re-run: uses IF NOT EXISTS and preserves existing records.
-- This updates existing tables; it does not drop or truncate data.

-- User profile and verification fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization VARCHAR(180);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(120);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- NGO profile fields
ALTER TABLE ngos ADD COLUMN IF NOT EXISTS registration_number VARCHAR(100);
ALTER TABLE ngos ADD COLUMN IF NOT EXISTS address TEXT NOT NULL DEFAULT 'Not provided';
ALTER TABLE ngos ADD COLUMN IF NOT EXISTS city VARCHAR(100) NOT NULL DEFAULT 'Not specified';
ALTER TABLE ngos ADD COLUMN IF NOT EXISTS verification_status VARCHAR(30) NOT NULL DEFAULT 'Pending Review';
ALTER TABLE ngos ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Inventory fields added/used by the current backend
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS reserved_quantity INTEGER NOT NULL DEFAULT 0;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS distributed_quantity INTEGER NOT NULL DEFAULT 0;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS min_threshold INTEGER NOT NULL DEFAULT 0;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS location VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS condition VARCHAR(30) NOT NULL DEFAULT 'New';
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS unit VARCHAR(30) NOT NULL DEFAULT 'piece';
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Community request fields
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS community_name VARCHAR(160) NOT NULL DEFAULT 'Community';
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS families_affected INTEGER NOT NULL DEFAULT 1;
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS urgency VARCHAR(20) NOT NULL DEFAULT 'Medium';
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'Pending Verification';
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Transfer fields
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS reason TEXT;
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'Requested';
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Delivery fields
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS volunteer_user_id UUID REFERENCES users(id);
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'Assigned';
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Donation fields
ALTER TABLE donations ADD COLUMN IF NOT EXISTS category VARCHAR(80) NOT NULL DEFAULT 'Other Essentials';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS target_ngo_name VARCHAR(180);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'Pledged';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Notification table (created if it did not exist)
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_notifications_user_id ON notifications(user_id);

-- Revoked JWT table
CREATE TABLE IF NOT EXISTS revoked_tokens (
    id UUID PRIMARY KEY,
    jti VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_revoked_tokens_jti ON revoked_tokens(jti);
CREATE INDEX IF NOT EXISTS ix_revoked_tokens_expires_at ON revoked_tokens(expires_at);

-- Backfill NGO profiles for older NGO accounts, without duplicating profiles.
INSERT INTO ngos (id, user_id, organization_name, address, city, verification_status, created_at)
SELECT gen_random_uuid(), u.id, COALESCE(NULLIF(u.organization, ''), u.name),
       COALESCE(NULLIF(u.location, ''), 'Not provided'),
       COALESCE(NULLIF(u.location, ''), 'Not specified'), 'Pending Review', NOW()
FROM users u
WHERE u.role = 'ngo'
  AND NOT EXISTS (SELECT 1 FROM ngos n WHERE n.user_id = u.id);

-- Keep user verification state aligned with NGO verification state.
UPDATE users u
SET is_verified = (n.verification_status = 'Verified')
FROM ngos n
WHERE n.user_id = u.id;
