/**
 * ATS MCP Server — User Profile Registry
 *
 * Maps Claude account emails to ASI role profiles (hr | manager | employee).
 * Reads from users.json in the same directory as this file's compiled output.
 *
 * users.json is gitignored — copy users.json.example to users.json and populate
 * it with your team's emails before deploying.
 */

import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
const USERS_PATH = join(__dirname, "../users.json");

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = "hr" | "manager" | "employee";

export interface UserProfile {
  email:       string;
  role:        UserRole;
  name?:       string;
  org_unit_id?: number; // optional: managers may be scoped to a department
}

export interface UserPermissions {
  can_search_referrals:  boolean;
  can_view_jobs:         boolean;
  can_view_applications: boolean;
  can_view_requisitions: boolean;
  can_view_org_units:    boolean;
  can_view_pay:          boolean;
  can_view_messages:     boolean;
  can_view_users:        boolean;
}

export interface ProfileResult {
  email:       string;
  role:        UserRole;
  name:        string;
  org_unit_id: number | null;
  permissions: UserPermissions;
}

// ─── Permission Map ───────────────────────────────────────────────────────────

const ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
  employee: {
    can_search_referrals:  true,
    can_view_jobs:         true,
    can_view_applications: false,
    can_view_requisitions: false,
    can_view_org_units:    false,
    can_view_pay:          false,
    can_view_messages:     false,
    can_view_users:        false,
  },
  manager: {
    can_search_referrals:  true,
    can_view_jobs:         true,
    can_view_applications: true,
    can_view_requisitions: true,
    can_view_org_units:    true,
    can_view_pay:          false,
    can_view_messages:     false,
    can_view_users:        false,
  },
  hr: {
    can_search_referrals:  true,
    can_view_jobs:         true,
    can_view_applications: true,
    can_view_requisitions: true,
    can_view_org_units:    true,
    can_view_pay:          true,
    can_view_messages:     true,
    can_view_users:        true,
  },
};

// ─── Registry Loader ─────────────────────────────────────────────────────────

function loadRegistry(): UserProfile[] {
  if (!existsSync(USERS_PATH)) return [];
  try {
    return JSON.parse(readFileSync(USERS_PATH, "utf-8")) as UserProfile[];
  } catch {
    return [];
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Resolve a user's profile by email.
 * Unknown emails default to the "employee" role so the system is
 * permissive for basic lookups but gated for sensitive data.
 */
export function resolveProfile(email: string): ProfileResult {
  const registry = loadRegistry();
  const normalised = email.trim().toLowerCase();
  const entry = registry.find(u => u.email.toLowerCase() === normalised);

  const role: UserRole       = entry?.role ?? "employee";
  const name: string         = entry?.name ?? email;
  const org_unit_id          = entry?.org_unit_id ?? null;
  const permissions          = ROLE_PERMISSIONS[role];

  return { email: normalised, role, name, org_unit_id, permissions };
}
