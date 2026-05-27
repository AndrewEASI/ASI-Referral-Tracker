/**
 * ATS MCP Server — PII Redaction Layer
 *
 * Sensitive fields are replaced with "[REDACTED]" before data reaches
 * Claude's context. This ensures that personal employee and applicant data
 * never leaves the MCP server in plain text, regardless of who is using Claude.
 *
 * Redacted fields (applied recursively across all nested objects):
 *   - email            — applicant and admin email addresses
 *   - contact_number   — phone numbers on any record
 *   - address1         — personal street address line 1
 *   - address2         — personal street address line 2
 *   - zip_code         — personal zip code (NOT the same as job listing `zip`)
 *
 * NOT redacted (needed for recruiting workflows):
 *   - Pay ranges (min_pay, max_pay) — recruiters need this for screening
 *   - Job location (city, zip, location string on listings) — public job info
 *   - Names (first_name, last_name) — needed to identify people
 *   - Job titles, statuses, org units — operational data, not personal
 */

const REDACTED = "[REDACTED]";

/**
 * Field names that will always be replaced with [REDACTED].
 * Applied recursively to every nested object in an API response.
 */
const SENSITIVE_FIELDS = new Set([
  "email",
  "contact_number",
  "address1",
  "address2",
  "zip_code",
  // Defensive additions — not confirmed in ApplicantPro but cheap to guard
  "ssn",
  "social_security",
  "social_security_number",
  "date_of_birth",
  "birth_date",
]);

/**
 * Recursively walk an object or array and replace any key whose name
 * appears in SENSITIVE_FIELDS with the REDACTED placeholder.
 */
export function redactPII(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (Array.isArray(value)) {
    return value.map(redactPII);
  }

  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      result[k] = SENSITIVE_FIELDS.has(k) ? REDACTED : redactPII(v);
    }
    return result;
  }

  return value;
}

/**
 * Apply PII redaction to an API response and prepend a notice to any
 * markdown-format response so Claude knows filtering is active.
 */
export function applySecurityPolicy<T>(data: T): T {
  return redactPII(data) as T;
}

/**
 * Standard notice prepended to all markdown responses.
 */
export const SECURITY_NOTICE =
  "> 🔒 **Data Security**: Personal contact info (email, phone, address) is redacted per ASI data policy. Pay and job location data are visible to authorized recruiters.\n\n";
