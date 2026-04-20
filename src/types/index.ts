// ─── Roles ────────────────────────────────────────────────────────────────────
export type Role = "PATIENT" | "CLINICIAN" | "ADMIN";

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthUser {
  role: Role;
  ppid?: string; // only for PATIENT role
}

export interface SignupPayload {
  username: string;
  password: string;
  // access: string;
  // refresh: string;
}

export interface LoginPayload {
  username: string;
  password: string;
  // access: string;
  // refresh: string;
}

export interface LoginResponse {
  ppid: string;
  role: Role;
  access: string;
  refresh: string;
}

export interface SignupResponse {
  ppid: string;
  role: Role;
  access: string;
  refresh: string;
}

// ─── Consent ──────────────────────────────────────────────────────────────────
export interface ConsentDocument {
  version: string;
  text: string;
  text_hash: string;
}

export interface ConsentAcceptPayload {
  version: string;
  text_hash: string;
}

// ─── Invitation ───────────────────────────────────────────────────────────────
export interface CreateInvitationPayload {
  ttl_minutes?: number;
}

export interface InvitationResponse {
  code: string;
  expires_at: string;
}

export interface ConsumeInvitationPayload {
  code: string;
}

// ─── Patient Profile & Linking ────────────────────────────────────────────────
export interface LinkedPatient {
  ppid: string;
  username: string;
  linked_at: string;
}

// ─── Tracking ─────────────────────────────────────────────────────────────────
export interface NRSPayload {
  value: number; // 0–10
}

export interface NRSRecord {
  id: number;
  value: number;
  recorded_at: string;
}

export interface ODIPayload {
  answers: number[]; // 10 items, each 0–5
}

export interface ODIAssessment {
  id: number;
  total_score: string;
  recorded_at: string;
}

export interface AdherencePayload {
  session_date: string; // YYYY-MM-DD
}

export interface AdherenceEvent {
  id: number;
  session_date: string;
  recorded_at: string;
}

// ─── Dashboard (clinician view of patient) ────────────────────────────────────
export interface PatientProgram {
  title: string;
  exercise_items: Record<string, unknown>[];
  frequency_per_week: number;
  repetitions: string;
  duration_minutes: number | null;
  progression_notes: string;
  updated_at: string;
}

export interface PatientDashboardData {
  ppid: string;
  nrs: NRSRecord[];
  odi: ODIAssessment[];
  adherence: AdherenceEvent[];
  program: PatientProgram | null;
}

// ─── Alert Rules ──────────────────────────────────────────────────────────────
export interface AlertRulePayload {
  nrs_threshold?: number | null;
  odi_threshold?: number | null;
  adherence_min_pct?: string | null;
  adherence_window_days?: number;
  active?: boolean;
}

export interface AlertRule extends AlertRulePayload {
  id: number;
}

export interface AlertEvent {
  id: number;
  reason: "NRS_THRESHOLD" | "ODI_THRESHOLD" | "ADHERENCE_LOW";
  details: Record<string, unknown>;
  status: "NEW" | "ACKNOWLEDGED" | "RESOLVED";
  triggered_at: string;
}

// ─── Program ──────────────────────────────────────────────────────────────────
export interface ProgramPayload {
  title?: string;
  exercise_items: Record<string, unknown>[];
  frequency_per_week: number;
  repetitions?: string;
  duration_minutes?: number | null;
  progression_notes: string;
}

// ─── Reports ──────────────────────────────────────────────────────────────────
export type ReportFormat = "PDF" | "CSV";
export type ReportStatus = "REQUESTED" | "PROGRESSING" | "GENERATED" | "FAILED";

export interface ReportRequestPayload {
  format: ReportFormat;
}

export interface ReportRequest {
  id: number;
  ppid: string;
  format: ReportFormat;
  status: ReportStatus;
  created_at: string;
  completed_at: string | null;
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export interface ClinicianUser {
  id: number;
  username: string;
  is_active: boolean;
  date_joined: string;
}

export interface CreateClinicianPayload {
  username: string;
  password: string;
}

export interface UpdateClinicianPayload {
  is_active: boolean;
  password?: string;
}

export interface AuditEvent {
  id: number;
  event_type: string;
  status: "SUCCEEDED" | "FAILED" | "BLOCKED";
  target_ppid: string;
  actor_id: number | null;
  target_user_id: number | null;
  ip_address: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}
