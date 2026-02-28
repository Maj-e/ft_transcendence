#!/usr/bin/env bash
# scripts/seed-test-users.sh
#
# Seeds two test users into accounts_db and player_db for development/testing.
# Also creates a bidirectional accepted friendship between them.
#
# Usage:
#   bash scripts/seed-test-users.sh           # from project root
#   make seed-test-users                       # if Makefile target exists
#
# Credentials:
#   testuser1 / Test1234!
#   testuser2 / Test1234!
#
# Prerequisites:
#   - Docker Compose services running (make up)
#   - postgres-accounts, postgres-player, postgres-friends healthy

set -euo pipefail

# ── Config ──────────────────────────────────────────────────────────────────

USER1_ID="96df586d-b2e8-4fb0-b5df-5de57157333e"
USER2_ID="46338919-d208-495e-966c-087714f58473"

PASSWORD="Test1234!"

# Generate a real bcrypt hash inside the users container (where bcrypt is installed)
echo "Generating bcrypt hash for test password..."
HASH=$(docker compose exec -T users node -e "require('bcrypt').hash('${PASSWORD}',12).then(h=>process.stdout.write(h))")
if [ -z "$HASH" ]; then
  echo "ERROR: Failed to generate bcrypt hash. Is the 'users' container running?"
  exit 1
fi
echo "  ✓ bcrypt hash generated (cost 12)"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║   Seeding test users into databases      ║"
echo "╚══════════════════════════════════════════╝"

# ── 1. accounts_db ──────────────────────────────────────────────────────────

echo ""
echo "── accounts_db ──"

docker compose exec -T postgres-accounts psql -U accounts -d accounts_db <<SQL
-- testuser1
INSERT INTO user_accounts (
  id, "ftId", login, email, password, "profileData",
  "registrationComplete", "failedLoginAttempts", "customizationPoints",
  "createdAt", "updatedAt", "lastLoginAt"
) VALUES (
  '${USER1_ID}',
  999001,
  'testuser1',
  'testuser1@test.42.fr',
  '${HASH}',
  '{"firstName":"Test","lastName":"User1","displayName":"testuser1","cursusLevel":0,"coalition":null,"coalitionColor":null,"wallet":0,"correctionPoints":0,"poolYear":"2025","poolMonth":"january","isStaff":false,"approvedProjects":[],"projectScores":{}}'::jsonb,
  true, 0, 0,
  NOW(), NOW(), NOW()
) ON CONFLICT (id) DO UPDATE SET
  password = EXCLUDED.password,
  "registrationComplete" = EXCLUDED."registrationComplete",
  "failedLoginAttempts" = 0,
  "lockedUntil" = NULL,
  "updatedAt" = NOW();

-- testuser2
INSERT INTO user_accounts (
  id, "ftId", login, email, password, "profileData",
  "registrationComplete", "failedLoginAttempts", "customizationPoints",
  "createdAt", "updatedAt", "lastLoginAt"
) VALUES (
  '${USER2_ID}',
  999002,
  'testuser2',
  'testuser2@test.42.fr',
  '${HASH}',
  '{"firstName":"Test","lastName":"User2","displayName":"testuser2","cursusLevel":0,"coalition":null,"coalitionColor":null,"wallet":0,"correctionPoints":0,"poolYear":"2025","poolMonth":"january","isStaff":false,"approvedProjects":[],"projectScores":{}}'::jsonb,
  true, 0, 0,
  NOW(), NOW(), NOW()
) ON CONFLICT (id) DO UPDATE SET
  password = EXCLUDED.password,
  "registrationComplete" = EXCLUDED."registrationComplete",
  "failedLoginAttempts" = 0,
  "lockedUntil" = NULL,
  "updatedAt" = NOW();
SQL

echo "  ✓ testuser1 (${USER1_ID})"
echo "  ✓ testuser2 (${USER2_ID})"

# ── 2. player_db ────────────────────────────────────────────────────────────

echo ""
echo "── player_db ──"

docker compose exec -T postgres-player psql -U player -d player_db <<SQL
-- testuser1 character
INSERT INTO characters (
  id, "userId", name, "className",
  str, dex, int, con,
  melee, ranged, magic,
  "maxHP", "currentHP", "magicPoints",
  talents, inventory, spells,
  "createdAt", "updatedAt"
) VALUES (
  'c1000000-0000-0000-0000-000000000001',
  '${USER1_ID}',
  'TestHero1', 'fighter',
  14, 10, 8, 12,
  5, 2, 0,
  120, 120, 40,
  '[]'::jsonb, '[]'::jsonb, '[]'::jsonb,
  NOW(), NOW()
) ON CONFLICT (id) DO NOTHING;

-- testuser2 character
INSERT INTO characters (
  id, "userId", name, "className",
  str, dex, int, con,
  melee, ranged, magic,
  "maxHP", "currentHP", "magicPoints",
  talents, inventory, spells,
  "createdAt", "updatedAt"
) VALUES (
  'c2000000-0000-0000-0000-000000000002',
  '${USER2_ID}',
  'TestHero2', 'mage',
  8, 10, 14, 10,
  0, 2, 5,
  80, 80, 80,
  '[]'::jsonb, '[]'::jsonb, '[]'::jsonb,
  NOW(), NOW()
) ON CONFLICT (id) DO NOTHING;
SQL

echo "  ✓ TestHero1 (fighter) for testuser1"
echo "  ✓ TestHero2 (mage) for testuser2"

# ── 3. friends_db ───────────────────────────────────────────────────────────

echo ""
echo "── friends_db ──"

# Friendship between testuser1 ↔ testuser2
docker compose exec -T postgres-friends psql -U friends -d friends_db <<SQL
INSERT INTO friendships (
  id, "requesterId", "addresseeId", status, "createdAt", "updatedAt"
) VALUES (
  'f0000000-0000-0000-0000-000000000001',
  '${USER1_ID}',
  '${USER2_ID}',
  'accepted',
  NOW(), NOW()
) ON CONFLICT (id) DO NOTHING;
SQL

echo "  ✓ testuser1 ↔ testuser2 (accepted friendship)"

# Auto-detect real users (non-test) and create friendships with both test users
echo ""
echo "── Auto-friending real users ──"

REAL_USERS=$(docker compose exec -T postgres-accounts psql -U accounts -d accounts_db -t -A -c \
  "SELECT id FROM user_accounts WHERE id NOT IN ('${USER1_ID}', '${USER2_ID}');")

if [ -z "$REAL_USERS" ]; then
  echo "  ⚠ No real users found — log in first, then re-run this script"
else
  COUNTER=100
  while IFS= read -r REAL_ID; do
    [ -z "$REAL_ID" ] && continue
    REAL_LOGIN=$(docker compose exec -T postgres-accounts psql -U accounts -d accounts_db -t -A -c \
      "SELECT login FROM user_accounts WHERE id = '${REAL_ID}';")
    COUNTER=$((COUNTER + 1))

    docker compose exec -T postgres-friends psql -U friends -d friends_db <<SQL
-- ${REAL_LOGIN} ↔ testuser1
INSERT INTO friendships (
  id, "requesterId", "addresseeId", status, "createdAt", "updatedAt"
) VALUES (
  'f0000000-0000-0000-0000-0000000${COUNTER}01',
  '${USER1_ID}',
  '${REAL_ID}',
  'accepted',
  NOW(), NOW()
) ON CONFLICT (id) DO UPDATE SET status = 'accepted', "updatedAt" = NOW();

-- ${REAL_LOGIN} ↔ testuser2
INSERT INTO friendships (
  id, "requesterId", "addresseeId", status, "createdAt", "updatedAt"
) VALUES (
  'f0000000-0000-0000-0000-0000000${COUNTER}02',
  '${USER2_ID}',
  '${REAL_ID}',
  'accepted',
  NOW(), NOW()
) ON CONFLICT (id) DO UPDATE SET status = 'accepted', "updatedAt" = NOW();
SQL

    echo "  ✓ ${REAL_LOGIN} ↔ testuser1 + testuser2 (accepted)"
  done <<< "$REAL_USERS"
fi

# ── Done ────────────────────────────────────────────────────────────────────

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║   Done! Login at https://localhost:8443  ║"
echo "║                                          ║"
echo "║   testuser1 / Test1234!                  ║"
echo "║   testuser2 / Test1234!                  ║"
echo "╚══════════════════════════════════════════╝"
