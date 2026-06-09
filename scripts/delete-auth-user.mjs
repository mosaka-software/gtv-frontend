#!/usr/bin/env node
// Delete a user from Supabase Auth (auth.users) via the Admin API.
//
// Requires the SERVICE ROLE key (NOT the anon/public key). Get it from:
//   Supabase dashboard -> Project Settings -> API -> service_role (secret)
//
// Usage:
//   SUPABASE_SERVICE_ROLE_KEY=xxxx node scripts/delete-auth-user.mjs <userId>            # dry run (default)
//   SUPABASE_SERVICE_ROLE_KEY=xxxx node scripts/delete-auth-user.mjs <userId> --confirm  # actually delete
//
// SUPABASE_URL defaults to the project URL below; override via env if needed.

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://nszeymkocpvuflwuvtmr.supabase.co";

const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const userId = process.argv[2] || "4081f741-da09-4aaf-9cea-2992b165ceb5";
const confirmed = process.argv.includes("--confirm");

if (!SERVICE_ROLE_KEY) {
  console.error(
    "ERROR: SUPABASE_SERVICE_ROLE_KEY is not set.\n" +
      "Get it from Supabase dashboard -> Project Settings -> API -> service_role (secret).\n" +
      "This is NOT the anon/public key in your .env.local."
  );
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

console.log(`Project: ${SUPABASE_URL}`);
console.log(`Target user: ${userId}`);

// Look the user up first so we know what we're deleting.
const { data: lookup, error: lookupErr } = await admin.auth.admin.getUserById(userId);
if (lookupErr) {
  console.error(`Could not find user: ${lookupErr.message}`);
  process.exit(1);
}
console.log(`Found: ${lookup.user?.email ?? "(no email)"}  created ${lookup.user?.created_at}`);

if (!confirmed) {
  console.log("\nDRY RUN — no changes made. Re-run with --confirm to delete this user.");
  process.exit(0);
}

// Second arg `false` (shouldSoftDelete = false) => hard delete, fully removes the row.
const { error: delErr } = await admin.auth.admin.deleteUser(userId, false);
if (delErr) {
  console.error(`Delete failed: ${delErr.message}`);
  process.exit(1);
}
console.log(`\n✅ Deleted user ${userId}`);
