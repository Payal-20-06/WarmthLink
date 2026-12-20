-- Run once against an existing WarmthLink database before starting this version.
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE inventory ADD COLUMN IF NOT EXISTS distributed_quantity INTEGER NOT NULL DEFAULT 0;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS min_threshold INTEGER NOT NULL DEFAULT 0;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS location VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS condition VARCHAR(30) NOT NULL DEFAULT 'New';

ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS community_name VARCHAR(160) NOT NULL DEFAULT 'Community';
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS families_affected INTEGER NOT NULL DEFAULT 1;
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS urgency VARCHAR(20) NOT NULL DEFAULT 'Medium';
ALTER TABLE community_requests ADD COLUMN IF NOT EXISTS image_url TEXT;

ALTER TABLE transfers ADD COLUMN IF NOT EXISTS reason TEXT;

ALTER TABLE donations ADD COLUMN IF NOT EXISTS category VARCHAR(80) NOT NULL DEFAULT 'Other Essentials';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS target_ngo_name VARCHAR(180);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Backfill NGO profiles for accounts created before automatic NGO profile creation.
INSERT INTO ngos (id, user_id, organization_name, address, city, verification_status, created_at)
SELECT gen_random_uuid(), u.id, COALESCE(NULLIF(u.organization, ''), u.name),
       COALESCE(NULLIF(u.location, ''), 'Not provided'),
       COALESCE(NULLIF(u.location, ''), 'Not specified'), 'Pending Review', NOW()
FROM users u
WHERE u.role = 'ngo'
  AND NOT EXISTS (SELECT 1 FROM ngos n WHERE n.user_id = u.id);

-- Existing NGO verification state is mirrored to users for /auth/me.
UPDATE users u SET is_verified = (n.verification_status = 'Verified')
FROM ngos n WHERE n.user_id = u.id;
