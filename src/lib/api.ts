/**
 * lib/api.ts
 *
 * Axios instance configured for Django Session + CSRF authentication.
 *
 * Django sets a `csrftoken` cookie on every response.
 * We must read that cookie and forward it as `X-CSRFToken` on
 * every state-mutating request (POST / PUT / PATCH / DELETE).
 *
 * `withCredentials: true` ensures the session cookie and CSRF cookie
 * are included in cross-origin requests to the backend.
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null; // SSR guard
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(";").shift() ?? null;
  return null;
}

// ---------------------------------------------------------------------------
// Instance
// ---------------------------------------------------------------------------

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api",
  withCredentials: true, // send session + csrf cookies
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ---------------------------------------------------------------------------
// Request interceptor — attach CSRF token
// ---------------------------------------------------------------------------

const CSRF_SAFE_METHODS = new Set(["get", "head", "options", "trace"]);

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const method = (config.method ?? "get").toLowerCase();
  if (!CSRF_SAFE_METHODS.has(method)) {
    const token = getCookie("csrftoken");
    if (token) {
      config.headers["X-CSRFToken"] = token;
    }
  }
  return config;
});

// ---------------------------------------------------------------------------
// Response interceptor — normalise errors
// ---------------------------------------------------------------------------

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Surface a human-readable message wherever possible
    const data = error.response?.data as Record<string, unknown> | undefined;
    const detail =
      (data?.detail as string) ??
      (data?.non_field_errors as string[])?.join(", ") ??
      error.message;
    return Promise.reject(new Error(detail));
  }
);

// ---------------------------------------------------------------------------
// Typed API helpers (one function per backend endpoint)
// ---------------------------------------------------------------------------

import type {
  AdherencePayload,
  AlertEvent,
  AlertRule,
  AlertRulePayload,
  AuditEvent,
  ClinicianUser,
  ConsentAcceptPayload,
  ConsentDocument,
  ConsumeInvitationPayload,
  CreateClinicianPayload,
  CreateInvitationPayload,
  InvitationResponse,
  LinkedPatient,
  LoginPayload,
  LoginResponse,
  NRSPayload,
  NRSRecord,
  ODIAssessment,
  ODIPayload,
  PatientDashboardData,
  PatientProgram,
  ProgramPayload,
  ReportFormat,
  ReportRequest,
  SignupPayload,
  SignupResponse,
  UpdateClinicianPayload,
} from "@/types";

// ── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
  signup: (payload: SignupPayload) =>
    api.post<SignupResponse>("/auth/signup", payload).then((r) => r.data),

  login: (payload: LoginPayload) =>
    api.post<LoginResponse>("/auth/login", payload).then((r) => r.data),

  logout: () => api.post<void>("/auth/logout").then((r) => r.data),

  getMyPpid: () =>
    api.get<{ ppid: string }>("/me/ppid").then((r) => r.data),
};

// ── Consent ─────────────────────────────────────────────────────────────────

export const consentApi = {
  getCurrent: () =>
    api.get<ConsentDocument>("/consent/current").then((r) => r.data),

  accept: (payload: ConsentAcceptPayload) =>
    api.post<{ version: string }>("/consent/accept", payload).then((r) => r.data),
};

// ── Linking ─────────────────────────────────────────────────────────────────

export const linkingApi = {
  createInvitation: (payload: CreateInvitationPayload = {}) =>
    api
      .post<InvitationResponse>("/clinician/invitations", payload)
      .then((r) => r.data),

  consumeInvitation: (payload: ConsumeInvitationPayload) =>
    api
      .post<{ linked: boolean }>("/patient/link", payload)
      .then((r) => r.data),

  getLinkedPatients: () =>
    api.get<LinkedPatient[]>("/clinician/patients").then((r) => r.data),
};

// ── Self-Tracking ────────────────────────────────────────────────────────────

export const trackingApi = {
  recordNRS: (payload: NRSPayload) =>
    api
      .post<NRSRecord>("/self-tracking/nrs", payload)
      .then((r) => r.data),

  recordODI: (payload: ODIPayload) =>
    api
      .post<ODIAssessment>("/self-tracking/odi", payload)
      .then((r) => r.data),

  recordAdherence: (payload: AdherencePayload) =>
    api
      .post<{ id: number; recorded_at: string }>(
        "/self-tracking/adherence",
        payload
      )
      .then((r) => r.data),
};

// ── Clinician Patient Views ──────────────────────────────────────────────────

export const clinicianApi = {
  getPatientDashboard: (ppid: string) =>
    api
      .get<PatientDashboardData>(`/clinician/patients/${ppid}/dashboard`)
      .then((r) => r.data),

  getAlertRules: (ppid: string) =>
    api
      .get<AlertRule>(`/clinician/patients/${ppid}/alert-rules`)
      .then((r) => r.data),

  upsertAlertRules: (ppid: string, payload: AlertRulePayload) =>
    api
      .put<AlertRule>(`/clinician/patients/${ppid}/alert-rules`, payload)
      .then((r) => r.data),

  getAlerts: (ppid: string) =>
    api
      .get<AlertEvent[]>(`/clinician/patients/${ppid}/alerts`)
      .then((r) => r.data),

  upsertProgram: (ppid: string, payload: ProgramPayload) =>
    api
      .put<{ id: number; active: boolean }>(
        `/clinician/patients/${ppid}/program`,
        payload
      )
      .then((r) => r.data),
};

// ── Patient Program ──────────────────────────────────────────────────────────

export const programApi = {
  getCurrentProgram: () =>
    api.get<PatientProgram>("/patient/program/current").then((r) => r.data),
};

// ── Reports ─────────────────────────────────────────────────────────────────

export const reportApi = {
  createRequest: (ppid: string, format: ReportFormat) =>
    api
      .post<{ id: number; status: string }>(
        `/patients/${ppid}/report-requests`,
        { format }
      )
      .then((r) => r.data),

  getStatus: (reportId: number) =>
    api.get<ReportRequest>(`/reports/${reportId}`).then((r) => r.data),

  downloadUrl: (reportId: number) =>
    `${api.defaults.baseURL}/reports/${reportId}/download`,
};

// ── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  listClinicians: () =>
    api.get<ClinicianUser[]>("/admin/clinicians").then((r) => r.data),

  createClinician: (payload: CreateClinicianPayload) =>
    api
      .post<ClinicianUser>("/admin/clinicians", payload)
      .then((r) => r.data),

  updateClinician: (userId: number, payload: UpdateClinicianPayload) =>
    api
      .patch<ClinicianUser>(`/admin/clinicians/${userId}`, payload)
      .then((r) => r.data),

  getAuditEvents: (params?: { event_type?: string; actor_id?: number }) =>
    api
      .get<AuditEvent[]>("/admin/audit-events", { params })
      .then((r) => r.data),
};
