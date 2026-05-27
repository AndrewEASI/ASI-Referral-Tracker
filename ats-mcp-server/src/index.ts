#!/usr/bin/env node
/**
 * ATS MCP Server
 *
 * Provides read-only access to the ApplicantAPI ATS Client API.
 * Covers: Job Listings, Users, Applicant Messages, Applications, Org Units, Requisitions.
 *
 * Authentication: set ATS_API_KEY environment variable before starting.
 * Transport: stdio (wrap with supergateway for HTTP access in Cowork).
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { apiGet, handleApiError, truncateIfNeeded } from "./services/api.js";
import { SECURITY_NOTICE } from "./security.js";
import { REFERRAL_SOURCE_ID, REFERRAL_STALE_DAYS } from "./constants.js";
import { resolveProfile } from "./users.js";

void REFERRAL_SOURCE_ID; void REFERRAL_STALE_DAYS; // used by refresh_referral_tracker.py
import type {
  JobListing,
  User,
  ApplicantMessage,
  Application,
  OrgUnit,
  Requisition
} from "./types.js";

// ─── Server Instance ──────────────────────────────────────────────────────────

const server = new McpServer({
  name: "ats-mcp-server",
  version: "1.0.0"
});

// ─── Shared Schemas ───────────────────────────────────────────────────────────

const ResponseFormat = z.enum(["markdown", "json"]).default("markdown")
  .describe("Output format: 'markdown' for human-readable, 'json' for raw data");

/** Validates YYYY-MM-DD date strings passed to ATS API filter parameters */
const DateParam = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format").optional();

// ─── 1. JOB LISTINGS ─────────────────────────────────────────────────────────

server.registerTool(
  "ats_list_jobs",
  {
    title: "List / Search Job Listings",
    description: `Search and filter job listings in the ATS.

Defaults to jobs from the last 30 days when no date filter is provided.
The API key's authorized sites are used automatically if site_id is omitted.

Args:
  - job_id (number, optional): Filter to a specific job listing ID
  - site_id (number, optional): Filter by site ID (defaults to all authorized sites)
  - is_active (0|1, optional): Filter by active status (1=active, 0=inactive)
  - template_id (number, optional): Filter by job template ID
  - org_unit_id (number, optional): Filter by org unit ID
  - employment_type_id (number, optional): Filter by employment type ID
  - scope_id (number, optional): Filter by scope ID
  - admin_first_name (string, optional): Filter by hiring admin first name
  - admin_last_name (string, optional): Filter by hiring admin last name
  - job_status (string, optional): Filter by job status
  - start_from (string, optional): Filter jobs that started on/after this date (UTC, YYYY-MM-DD)
  - start_until (string, optional): Filter jobs that started on/before this date (UTC, YYYY-MM-DD)
  - end_from (string, optional): Filter jobs ending on/after this date (UTC, YYYY-MM-DD)
  - end_until (string, optional): Filter jobs ending on/before this date (UTC, YYYY-MM-DD)
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of job listing objects with full detail.`,
    inputSchema: z.object({
      job_id: z.number().int().positive().optional().describe("Filter to a specific job listing ID"),
      site_id: z.number().int().positive().optional().describe("Filter by site ID"),
      is_active: z.union([z.literal(0), z.literal(1)]).optional().describe("1=active, 0=inactive"),
      template_id: z.number().int().positive().optional().describe("Filter by job template ID"),
      org_unit_id: z.number().int().positive().optional().describe("Filter by org unit ID"),
      employment_type_id: z.number().int().positive().optional().describe("Filter by employment type ID"),
      scope_id: z.number().int().positive().optional().describe("Filter by scope ID"),
      admin_first_name: z.string().optional().describe("Filter by hiring admin first name"),
      admin_last_name: z.string().optional().describe("Filter by hiring admin last name"),
      job_status: z.string().optional().describe("Filter by job status string"),
      start_from: DateParam.describe("Jobs starting on/after this date (UTC, YYYY-MM-DD)"),
      start_until: DateParam.describe("Jobs starting on/before this date (UTC, YYYY-MM-DD)"),
      end_from: DateParam.describe("Jobs ending on/after this date (UTC, YYYY-MM-DD)"),
      end_until: DateParam.describe("Jobs ending on/before this date (UTC, YYYY-MM-DD)"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const jobs = await apiGet<JobListing[]>("/jobs", queryParams);

      if (!jobs.length) {
        return { content: [{ type: "text", text: "No job listings found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(jobs, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, jobs.length) }] };
      }

      const lines: string[] = [`# Job Listings (${jobs.length} results)\n`];
      for (const job of jobs as Record<string, unknown>[]) {
        const id = job["id"] ?? "?";
        const title = String(job["title"] ?? "Untitled");
        const status = String((job["open_or_closed"] as string | undefined) ?? "Unknown");
        const active = job["is_active"] === 1 ? "Yes" : "No";
        const orgUnit = (job["org_unit"] as Record<string, unknown> | null | undefined);
        const settings = (job["settings"] as Record<string, unknown> | null | undefined);
        const admin = settings?.["assigned_admin"] as Record<string, unknown> | undefined;
        const location = settings?.["location"] as Record<string, unknown> | undefined;
        const payDetail = (job["pay_detail"] as Record<string, unknown> | null | undefined);
        const empType = (job["employment_type"] as Record<string, unknown> | null | undefined);

        lines.push(`## ${title} (ID: ${String(id)})`);
        lines.push(`- **Status**: ${status} | **Active**: ${active}`);
        if (empType?.["title"]) lines.push(`- **Employment Type**: ${String(empType["title"])}`);
        if (orgUnit?.["title"]) lines.push(`- **Org Unit**: ${String(orgUnit["title"])}`);
        if (location?.["location"]) lines.push(`- **Location**: ${String(location["location"])}`);
        if (admin) lines.push(`- **Assigned Admin**: ${String(admin["first_name"] ?? "")} ${String(admin["last_name"] ?? "")} (${String(admin["email"] ?? "")})`);
        if (payDetail?.["min_pay"] && payDetail?.["max_pay"]) {
          lines.push(`- **Pay Range**: $${String(payDetail["min_pay"])} – $${String(payDetail["max_pay"])} ${String(payDetail["name"] ?? "")}`);
        }
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),jobs.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_job",
  {
    title: "Get Job Listing by ID",
    description: `Retrieve a single job listing record by its ID.

Args:
  - job_id (number, required): The job listing ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full job listing detail object.`,
    inputSchema: z.object({
      job_id: z.number().int().positive().describe("The job listing ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ job_id, response_format }) => {
    try {
      const job = await apiGet<Record<string, unknown>>(`/jobs/${job_id}`);
      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(job, null, 2) }] };
      }
      const settings = job["settings"] as Record<string, unknown> | undefined;
      const admin = settings?.["assigned_admin"] as Record<string, unknown> | undefined;
      const location = settings?.["location"] as Record<string, unknown> | undefined;
      const orgUnit = job["org_unit"] as Record<string, unknown> | undefined;
      const empType = job["employment_type"] as Record<string, unknown> | undefined;
      const payDetail = job["pay_detail"] as Record<string, unknown> | undefined;
      const scope = job["scope"] as Record<string, unknown> | undefined;
      const template = job["job_template"] as Record<string, unknown> | undefined;

      const lines: string[] = [
        `# ${String(job["title"] ?? "Untitled")} (ID: ${String(job["id"] ?? job_id)})`, ""
      ];
      lines.push(`- **Status**: ${String(job["open_or_closed"] ?? "Unknown")} | **Active**: ${job["is_active"] === 1 ? "Yes" : "No"}`);
      if (empType?.["title"]) lines.push(`- **Employment Type**: ${String(empType["title"])}`);
      if (scope?.["name"]) lines.push(`- **Scope**: ${String(scope["name"])}`);
      if (orgUnit?.["title"]) lines.push(`- **Org Unit**: ${String(orgUnit["title"])}`);
      if (location?.["location"]) lines.push(`- **Location**: ${String(location["location"])}`);
      if (job["start_date"]) lines.push(`- **Start Date**: ${String(job["start_date"])}`);
      if (job["end_date"]) lines.push(`- **End Date**: ${String(job["end_date"])}`);
      if (payDetail?.["min_pay"] && payDetail?.["max_pay"]) {
        lines.push(`- **Pay Range**: $${String(payDetail["min_pay"])} – $${String(payDetail["max_pay"])} ${String(payDetail["name"] ?? "")}`);
      }
      if (admin) lines.push(`- **Assigned Admin**: ${String(admin["first_name"] ?? "")} ${String(admin["last_name"] ?? "")} (${String(admin["email"] ?? "")})`);
      if (template?.["title"]) lines.push(`- **Job Template**: ${String(template["title"])}`);
      if (job["opening_notes"]) lines.push(`- **Opening Notes**: ${String(job["opening_notes"])}`);
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── 2. USERS ─────────────────────────────────────────────────────────────────

server.registerTool(
  "ats_list_users",
  {
    title: "List / Search Users",
    description: `Search and filter ATS users (admin accounts).

Args:
  - user_id (number, optional): Filter to a specific user ID
  - site_id (number, optional): Filter by site ID (defaults to all authorized sites)
  - email (string, optional): Filter by email address
  - first_name (string, optional): Filter by first name
  - last_name (string, optional): Filter by last name
  - is_active (0|1, optional): Filter by active status (1=active, 0=inactive)
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of user objects.`,
    inputSchema: z.object({
      user_id: z.number().int().positive().optional().describe("Filter to a specific user ID"),
      site_id: z.number().int().positive().optional().describe("Filter by site ID"),
      email: z.string().email().optional().describe("Filter by email address"),
      first_name: z.string().optional().describe("Filter by first name"),
      last_name: z.string().optional().describe("Filter by last name"),
      is_active: z.union([z.literal(0), z.literal(1)]).optional().describe("1=active, 0=inactive"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const users = await apiGet<User[]>("/users", queryParams);

      if (!users.length) {
        return { content: [{ type: "text", text: "No users found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(users, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, users.length) }] };
      }

      const lines: string[] = [`# Users (${users.length} results)\n`];
      for (const u of users as Record<string, unknown>[]) {
        lines.push(`## ${[u["first_name"], u["last_name"]].filter(Boolean).join(" ") || "Unknown"} (ID: ${String(u["id"] ?? u["user_id"] ?? "?")})`);
        if (u["email"]) lines.push(`- **Email**: ${String(u["email"])}`);
        if (u["is_active"] != null) lines.push(`- **Active**: ${u["is_active"] === 1 ? "Yes" : "No"}`);
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),users.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_user",
  {
    title: "Get User by ID",
    description: `Retrieve a single ATS user record by their ID.

Args:
  - user_id (number, required): The user ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full user detail object including roles.`,
    inputSchema: z.object({
      user_id: z.number().int().positive().describe("The user ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ user_id, response_format }) => {
    try {
      const user = await apiGet<User>(`/users/${user_id}`);
      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(user, null, 2) }] };
      }
      const lines: string[] = [
        `# User: ${[user.first_name, user.last_name].filter(Boolean).join(" ") || "Unknown"} (ID: ${String(user_id)})`,
        ""
      ];
      for (const [k, v] of Object.entries(user)) {
        if (v != null) lines.push(`- **${k}**: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── 3. APPLICANT MESSAGES ────────────────────────────────────────────────────

server.registerTool(
  "ats_list_applicant_messages",
  {
    title: "List / Search Applicant Messages",
    description: `Search and filter messages sent to or from applicants.

Args:
  - message_id (number, optional): Filter to a specific message ID
  - site_id (number, optional): Filter by site ID
  - application_id (number, optional): Filter messages for a specific application
  - sender_id (number, optional): Filter by sender user ID
  - recipient_id (number, optional): Filter by recipient user ID
  - type (string, optional): Filter by message type
  - direction (string, optional): Filter by direction (inbound/outbound)
  - created_from (string, optional): Messages created on/after this date (UTC, YYYY-MM-DD)
  - created_until (string, optional): Messages created on/before this date (UTC, YYYY-MM-DD)
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of applicant message objects.`,
    inputSchema: z.object({
      message_id: z.number().int().positive().optional().describe("Filter to a specific message ID"),
      site_id: z.number().int().positive().optional().describe("Filter by site ID"),
      application_id: z.number().int().positive().optional().describe("Filter messages for a specific application"),
      sender_id: z.number().int().positive().optional().describe("Filter by sender user ID"),
      recipient_id: z.number().int().positive().optional().describe("Filter by recipient user ID"),
      type: z.string().optional().describe("Filter by message type"),
      direction: z.string().optional().describe("Filter by direction (e.g. inbound, outbound)"),
      created_from: DateParam.describe("Messages created on/after this date (UTC, YYYY-MM-DD)"),
      created_until: DateParam.describe("Messages created on/before this date (UTC, YYYY-MM-DD)"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const messages = await apiGet<ApplicantMessage[]>("/applicant-messages", queryParams);

      if (!messages.length) {
        return { content: [{ type: "text", text: "No applicant messages found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(messages, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, messages.length) }] };
      }

      const lines: string[] = [`# Applicant Messages (${messages.length} results)\n`];
      for (const m of messages) {
        lines.push(`## Message ID: ${String(m.message_id ?? "?")}`);
        if (m.application_id != null) lines.push(`- **Application ID**: ${String(m.application_id)}`);
        if (m.type) lines.push(`- **Type**: ${String(m.type)}`);
        if (m.direction) lines.push(`- **Direction**: ${String(m.direction)}`);
        if (m.created_at) lines.push(`- **Created**: ${String(m.created_at)}`);
        if (m.subject) lines.push(`- **Subject**: ${String(m.subject)}`);
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),messages.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_applicant_message",
  {
    title: "Get Applicant Message by ID",
    description: `Retrieve a single applicant message record by its ID.

Args:
  - message_id (number, required): The message ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full message detail object including body text.`,
    inputSchema: z.object({
      message_id: z.number().int().positive().describe("The message ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ message_id, response_format }) => {
    try {
      const messages = await apiGet<ApplicantMessage[]>(`/applicant-messages/${message_id}`);
      const message = Array.isArray(messages) ? messages[0] : messages;

      if (!message) {
        return { content: [{ type: "text", text: `No message found with ID ${message_id}.` }] };
      }

      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(message, null, 2) }] };
      }

      const lines: string[] = [`# Applicant Message (ID: ${String(message_id)})`, ""];
      for (const [k, v] of Object.entries(message)) {
        if (v != null) lines.push(`- **${k}**: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── 4. APPLICATIONS ─────────────────────────────────────────────────────────

server.registerTool(
  "ats_list_applications",
  {
    title: "List / Search Applications",
    description: `Search and filter job applications in the ATS.

Args:
  - application_id (number, optional): Filter to a specific application ID
  - site_id (number, optional): Filter by site ID
  - listing_id (number, optional): Filter by job listing ID
  - org_unit_id (number, optional): Filter by org unit ID
  - status_id (number, optional): Filter by application status ID
  - status_type (string, optional): Filter by status type string
  - source_id (number, optional): Filter by source ID
  - source_type (string, optional): Filter by source type string
  - source_other (string, optional): Filter by other source description
  - is_disqualified (0|1, optional): Filter disqualified applications (1=yes)
  - is_internal (0|1, optional): Filter internal applicants (1=yes)
  - user_id (number, optional): Filter by applicant user ID
  - email (string, optional): Filter by applicant email
  - started_from / started_until (string, optional): Filter by application start date (UTC, YYYY-MM-DD)
  - submitted_from / submitted_until (string, optional): Filter by submission date
  - submitted_follow_up_from / submitted_follow_up_until (string, optional): Filter by follow-up date
  - archived_from / archived_until (string, optional): Filter by archive date
  - disposition_from / disposition_until (string, optional): Filter by disposition date
  - include_application_questions (0|1, optional): Include question answers (1=yes)
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of application objects.`,
    inputSchema: z.object({
      application_id: z.number().int().positive().optional(),
      site_id: z.number().int().positive().optional(),
      listing_id: z.number().int().positive().optional().describe("Filter by job listing ID"),
      org_unit_id: z.number().int().positive().optional(),
      status_id: z.number().int().positive().optional(),
      status_type: z.string().optional(),
      source_id: z.number().int().positive().optional(),
      source_type: z.string().optional(),
      source_other: z.string().optional(),
      is_disqualified: z.union([z.literal(0), z.literal(1)]).optional().describe("1=disqualified, 0=not disqualified"),
      is_internal: z.union([z.literal(0), z.literal(1)]).optional().describe("1=internal applicant"),
      user_id: z.number().int().positive().optional(),
      email: z.string().email().optional().describe("Filter by applicant email"),
      started_from: DateParam.describe("Applications started on/after (UTC, YYYY-MM-DD)"),
      started_until: DateParam.describe("Applications started on/before (UTC, YYYY-MM-DD)"),
      submitted_from: DateParam.describe("Submitted on/after (UTC, YYYY-MM-DD)"),
      submitted_until: DateParam.describe("Submitted on/before (UTC, YYYY-MM-DD)"),
      submitted_follow_up_from: DateParam,
      submitted_follow_up_until: DateParam,
      archived_from: DateParam.describe("Archived on/after (UTC, YYYY-MM-DD)"),
      archived_until: DateParam.describe("Archived on/before (UTC, YYYY-MM-DD)"),
      disposition_from: DateParam.describe("Dispositioned on/after (UTC, YYYY-MM-DD)"),
      disposition_until: DateParam.describe("Dispositioned on/before (UTC, YYYY-MM-DD)"),
      include_application_questions: z.union([z.literal(0), z.literal(1)]).optional().describe("1=include question answers"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const apps = await apiGet<Application[]>("/applications", queryParams);

      if (!apps.length) {
        return { content: [{ type: "text", text: "No applications found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(apps, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, apps.length) }] };
      }

      const lines: string[] = [`# Applications (${apps.length} results)\n`];
      for (const a of apps as Record<string, unknown>[]) {
        lines.push(`## Application ID: ${String(a["id"] ?? a["application_id"] ?? "?")}`);
        if (a["email"]) lines.push(`- **Applicant Email**: ${String(a["email"])}`);
        if (a["listing_id"] != null) lines.push(`- **Listing ID**: ${String(a["listing_id"])}`);
        const status = a["status"] as Record<string, unknown> | undefined;
        if (status?.["title"]) lines.push(`- **Status**: ${String(status["title"])}`);
        if (a["submitted_date"]) lines.push(`- **Submitted**: ${String(a["submitted_date"])}`);
        if (a["is_disqualified"] != null) lines.push(`- **Disqualified**: ${a["is_disqualified"] === 1 ? "Yes" : "No"}`);
        if (a["is_internal"] != null) lines.push(`- **Internal**: ${a["is_internal"] === 1 ? "Yes" : "No"}`);
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),apps.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_application",
  {
    title: "Get Application by ID",
    description: `Retrieve a single application record by its ID.

Args:
  - application_id (number, required): The application ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full application detail object.`,
    inputSchema: z.object({
      application_id: z.number().int().positive().describe("The application ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ application_id, response_format }) => {
    try {
      const app = await apiGet<Application>(`/applications/${application_id}`);
      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(app, null, 2) }] };
      }
      const lines: string[] = [`# Application (ID: ${String(application_id)})`, ""];
      for (const [k, v] of Object.entries(app)) {
        if (v != null) lines.push(`- **${k}**: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── 5. ORG UNITS ─────────────────────────────────────────────────────────────

server.registerTool(
  "ats_list_org_units",
  {
    title: "List / Search Org Units",
    description: `Search and filter organizational units in the ATS.

Args:
  - org_unit_id (number, optional): Filter to a specific org unit ID
  - site_id (number, optional): Filter by site ID
  - parent_org_unit (number, optional): Filter by parent org unit ID
  - is_active (0|1, optional): Filter by active status (1=active)
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of org unit objects.`,
    inputSchema: z.object({
      org_unit_id: z.number().int().positive().optional(),
      site_id: z.number().int().positive().optional(),
      parent_org_unit: z.number().int().positive().optional().describe("Filter by parent org unit ID"),
      is_active: z.union([z.literal(0), z.literal(1)]).optional().describe("1=active, 0=inactive"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const units = await apiGet<OrgUnit[]>("/org-units", queryParams);

      if (!units.length) {
        return { content: [{ type: "text", text: "No org units found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(units, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, units.length) }] };
      }

      const lines: string[] = [`# Org Units (${units.length} results)\n`];
      for (const u of units as Record<string, unknown>[]) {
        lines.push(`## ${String(u["title"] ?? u["name"] ?? "Unnamed")} (ID: ${String(u["id"] ?? u["org_unit_id"] ?? "?")})`);
        if (u["parent_org_unit"] != null) lines.push(`- **Parent Org Unit ID**: ${String(u["parent_org_unit"])}`);
        if (u["is_active"] != null) lines.push(`- **Active**: ${u["is_active"] === 1 ? "Yes" : "No"}`);
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),units.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_org_unit",
  {
    title: "Get Org Unit by ID",
    description: `Retrieve a single org unit record by its ID.

Args:
  - org_unit_id (number, required): The org unit ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full org unit detail object.`,
    inputSchema: z.object({
      org_unit_id: z.number().int().positive().describe("The org unit ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ org_unit_id, response_format }) => {
    try {
      const units = await apiGet<OrgUnit[]>(`/org-units/${org_unit_id}`);
      const unit = Array.isArray(units) ? units[0] : units;

      if (!unit) {
        return { content: [{ type: "text", text: `No org unit found with ID ${org_unit_id}.` }] };
      }

      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(unit, null, 2) }] };
      }

      const lines: string[] = [`# Org Unit: ${String(unit.name ?? "Unnamed")} (ID: ${String(org_unit_id)})`, ""];
      for (const [k, v] of Object.entries(unit)) {
        if (v != null) lines.push(`- **${k}**: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── 6. REQUISITIONS ─────────────────────────────────────────────────────────

server.registerTool(
  "ats_list_requisitions",
  {
    title: "List / Search Requisitions",
    description: `Search and filter job requisitions in the ATS.

Args:
  - requisition_id (number, optional): Filter to a specific requisition ID
  - site_id (number, optional): Filter by site ID
  - job_type_id (number, optional): Filter by job type ID
  - is_active (0|1, optional): Filter by active status (1=active)
  - created_from (string, optional): Requisitions created on/after (UTC, YYYY-MM-DD)
  - created_until (string, optional): Requisitions created on/before (UTC, YYYY-MM-DD)
  - requested_by (number, optional): Filter by requesting user ID
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Array of requisition objects.`,
    inputSchema: z.object({
      requisition_id: z.number().int().positive().optional(),
      site_id: z.number().int().positive().optional(),
      job_type_id: z.number().int().positive().optional().describe("Filter by job type ID"),
      is_active: z.union([z.literal(0), z.literal(1)]).optional().describe("1=active, 0=inactive"),
      created_from: z.string().optional().describe("Created on/after (UTC, YYYY-MM-DD)"),
      created_until: z.string().optional().describe("Created on/before (UTC, YYYY-MM-DD)"),
      requested_by: z.number().int().positive().optional().describe("Filter by requesting user ID"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  async (params) => {
    try {
      const { response_format, ...queryParams } = params;
      const reqs = await apiGet<Requisition[]>("/requisitions", queryParams);

      if (!reqs.length) {
        return { content: [{ type: "text", text: "No requisitions found matching the given filters." }] };
      }

      if (response_format === "json") {
        const out = JSON.stringify(reqs, null, 2);
        return { content: [{ type: "text", text: truncateIfNeeded(out, reqs.length) }] };
      }

      const lines: string[] = [`# Requisitions (${reqs.length} results)\n`];
      for (const r of reqs as Record<string, unknown>[]) {
        lines.push(`## Requisition ID: ${String(r["id"] ?? r["requisition_id"] ?? "?")}`);
        const jobType = r["job_type"] as Record<string, unknown> | undefined;
        if (jobType?.["title"]) lines.push(`- **Job Type**: ${String(jobType["title"])}`);
        if (r["is_active"] != null) lines.push(`- **Active**: ${r["is_active"] === 1 ? "Yes" : "No"}`);
        if (r["created_date"]) lines.push(`- **Created**: ${String(r["created_date"])}`);
        const requestedBy = r["requested_by"] as Record<string, unknown> | undefined;
        if (requestedBy?.["first_name"]) lines.push(`- **Requested By**: ${String(requestedBy["first_name"])} ${String(requestedBy["last_name"] ?? "")}`);
        lines.push("");
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + truncateIfNeeded(lines.join("\n"),reqs.length) }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

server.registerTool(
  "ats_get_requisition",
  {
    title: "Get Requisition by ID",
    description: `Retrieve a single requisition record by its ID.

Args:
  - requisition_id (number, required): The requisition ID to retrieve
  - response_format ('markdown'|'json'): Output format (default: 'markdown')

Returns: Full requisition detail object.`,
    inputSchema: z.object({
      requisition_id: z.number().int().positive().describe("The requisition ID to retrieve"),
      response_format: ResponseFormat
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  async ({ requisition_id, response_format }) => {
    try {
      const req = await apiGet<Requisition>(`/requisitions/${requisition_id}`);
      if (response_format === "json") {
        return { content: [{ type: "text", text: JSON.stringify(req, null, 2) }] };
      }
      const lines: string[] = [`# Requisition (ID: ${String(requisition_id)})`, ""];
      for (const [k, v] of Object.entries(req)) {
        if (v != null) lines.push(`- **${k}**: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
      }
      return { content: [{ type: "text", text: SECURITY_NOTICE + lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: handleApiError(err) }] };
    }
  }
);

// ─── Tool: Get My Profile ─────────────────────────────────────────────────────

server.registerTool(
  "ats_get_my_profile",
  {
    title: "Get My ATS Profile & Permissions",
    description: `Resolve the calling user's role and permissions within the ASI ATS integration.

Pass the user's Claude account email. Returns their role (hr | manager | employee),
display name, and a permissions object that skills use to gate what data and tools
are available in the session.

Unknown emails default to the "employee" role — permissive for basic lookups,
gated for sensitive data (pay, messages, user accounts).

Call this at the start of any ATS session to establish what the user can access.`,
    inputSchema: z.object({
      email: z.string().email().describe("The calling user's Claude account email address"),
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  ({ email }) => {
    const profile = resolveProfile(email);
    return {
      content: [{ type: "text", text: JSON.stringify(profile) }]
    };
  }
);

// ─── Tool: Search Employee Referrals (from local cache) ───────────────────────

// Path: NARWHAL/ats-mcp-server/dist/index.js → ../../referral_data.json = NARWHAL/referral_data.json
const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
const REFERRAL_DATA_PATH = join(__dirname, "../../referral_data.json");

interface ReferralRecord {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  job_title: string;
  status: string;
  status_type: string;
  referred_by: string;
  submitted_at: string;
  last_activity: string;
  days_inactive: number | null;
  is_disqualified: boolean;
  applied_display: string;
  activity_display: string;
  is_stale: boolean;
}

interface ReferralCache {
  generated_at: string;
  total: number;
  stale_count: number;
  records: ReferralRecord[];
}

server.registerTool(
  "ats_search_referrals",
  {
    title: "Search Employee Referrals by Candidate Name",
    description: `Search Employee Referral applications by candidate first and/or last name.

Reads from the local referral_data.json cache (generated by refresh_referral_tracker.py).
Filters by candidate name using case-insensitive substring matching.

Use this for the ASI Referral Tracker to let employees check the pipeline status of their referrals.

Returns: total, generated_at (cache timestamp), and matching records with id, full_name,
job_title, status, status_type, referred_by, submitted_at, last_activity, days_inactive,
is_disqualified, is_stale (inactive ≥ 3 days).`,
    inputSchema: z.object({
      first_name: z.string().optional().describe("Candidate first name (substring, case-insensitive)"),
      last_name:  z.string().optional().describe("Candidate last name (substring, case-insensitive)"),
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  ({ first_name, last_name }) => {
    // ── Load cache ────────────────────────────────────────────────────────────
    if (!existsSync(REFERRAL_DATA_PATH)) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            error: "referral_data.json not found",
            hint:  "Run refresh_referral_tracker.py in the NARWHAL folder to generate it.",
            path:  REFERRAL_DATA_PATH,
          })
        }]
      };
    }

    let cache: ReferralCache;
    try {
      cache = JSON.parse(readFileSync(REFERRAL_DATA_PATH, "utf-8")) as ReferralCache;
    } catch (err) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ error: "Failed to parse referral_data.json", detail: String(err) })
        }]
      };
    }

    if (!first_name && !last_name) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            error: "Provide at least one of first_name or last_name to search.",
            total_in_cache: cache.total,
            generated_at:   cache.generated_at,
          })
        }]
      };
    }

    // ── Filter ────────────────────────────────────────────────────────────────
    const fnLower = (first_name ?? "").toLowerCase().trim();
    const lnLower = (last_name  ?? "").toLowerCase().trim();

    const matched = cache.records.filter(r => {
      const fn = r.first_name.toLowerCase();
      const ln = r.last_name.toLowerCase();
      if (fnLower && lnLower) return fn.includes(fnLower) && ln.includes(lnLower);
      if (fnLower) return fn.includes(fnLower);
      if (lnLower) return ln.includes(lnLower);
      return false;
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          total:        matched.length,
          generated_at: cache.generated_at,
          records:      matched,
        })
      }]
    };
  }
);

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  if (!process.env.ATS_API_KEY) {
    console.error("ERROR: ATS_API_KEY environment variable is required.");
    console.error("Set it before starting: ATS_API_KEY=<your-key> node dist/index.js");
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ATS MCP Server running via stdio (wrap with supergateway for HTTP)");
}

main().catch((err: unknown) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
