/**
 * hooks/queries.ts
 *
 * Centralised TanStack Query hooks, one per API surface.
 */

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import {
  adminApi,
  authApi,
  clinicianApi,
  consentApi,
  linkingApi,
  programApi,
  reportApi,
  trackingApi,
} from "@/lib/api";
import {
  selectConsentAccepted,
  useAuthStore,
} from "@/store/authStore";
import type {
  AdherencePayload,
  AlertRulePayload,
  ConsumeInvitationPayload,
  CreateClinicianPayload,
  CreateInvitationPayload,
  LoginPayload,
  NRSPayload,
  ODIPayload,
  ProgramPayload,
  ReportFormat,
  SignupPayload,
  UpdateClinicianPayload,
} from "@/types";

// ============================================================================
// Query keys
// ============================================================================

export const QK = {
  consent: ["consent"] as const,
  linkedPatients: ["clinician", "patients"] as const,
  patientDashboard: (ppid: string) => ["clinician", "patient", ppid] as const,
  patientAlerts: (ppid: string) => ["clinician", "alerts", ppid] as const,
  patientAlertRules: (ppid: string) => ["clinician", "alert-rules", ppid] as const,
  currentProgram: ["patient", "program"] as const,
  clinicians: ["admin", "clinicians"] as const,
  auditEvents: (params: Record<string, unknown>) => ["admin", "audit", params] as const,
};

// ============================================================================
// Auth
// ============================================================================

export function useSignup() {
  const setUser = useAuthStore((s) => s.setUser);
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: SignupPayload) => authApi.signup(payload),
    onSuccess: (data) => {
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);

    setUser({ role: data.role, ppid: data.ppid });
    router.push("/patient/consent");
},
  });
}

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  const setConsentAccepted = useAuthStore((s) => s.setConsentAccepted);
  const router = useRouter();
  const searchParams = useSearchParams();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: async (data) => {
      let ppid: string | undefined;
      if (data.role === "PATIENT") {
        try {
          const res = await authApi.getMyPpid();
          ppid = res.ppid;
        } catch {
          /* ignore */
        }
      }

      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);

      setUser({ role: data.role, ppid: data.ppid });
      router.push("/patient/consent");
      // Honour ?next= redirect set by middleware
      const next = searchParams.get("next");

      switch (data.role) {
        case "PATIENT":
          setConsentAccepted(false);
          router.push(next && next.startsWith("/patient") ? next : "/patient/consent");
          break;
        case "CLINICIAN":
          router.push(next && next.startsWith("/clinician") ? next : "/clinician/dashboard");
          break;
        case "ADMIN":
          router.push(next && next.startsWith("/admin") ? next : "/admin/clinicians");
          break;
      }
    },
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const router = useRouter();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearAuth();
      qc.clear();
      router.push("/auth/login");
    },
  });
}

// ============================================================================
// Consent
// ============================================================================

export function useCurrentConsent() {
  return useQuery({
    queryKey: QK.consent,
    queryFn: () => consentApi.getCurrent(),
  });
}

export function useAcceptConsent() {
  const setConsentAccepted = useAuthStore((s) => s.setConsentAccepted);
  const router = useRouter();

  return useMutation({
    mutationFn: consentApi.accept,
    onSuccess: () => {
      setConsentAccepted(true);
      router.push("/patient/dashboard");
    },
  });
}

// ============================================================================
// Invitation
// ============================================================================

export function useCreateInvitation() {
  return useMutation({
    mutationFn: (payload: CreateInvitationPayload = {}) =>
      linkingApi.createInvitation(payload),
  });
}

export function useConsumeInvitation() {
  const router = useRouter();
  return useMutation({
    mutationFn: (payload: ConsumeInvitationPayload) =>
      linkingApi.consumeInvitation(payload),
    onSuccess: () => {
      router.push("/patient/dashboard");
    },
  });
}

// ============================================================================
// Linked patients
// ============================================================================

export function useLinkedPatients() {
  return useQuery({
    queryKey: QK.linkedPatients,
    queryFn: () => linkingApi.getLinkedPatients(),
  });
}

// ============================================================================
// Patient dashboard (clinician view)
// ============================================================================

export function usePatientDashboard(ppid: string) {
  return useQuery({
    queryKey: QK.patientDashboard(ppid),
    queryFn: () => clinicianApi.getPatientDashboard(ppid),
    enabled: Boolean(ppid),
  });
}

export function usePatientAlerts(ppid: string) {
  return useQuery({
    queryKey: QK.patientAlerts(ppid),
    queryFn: () => clinicianApi.getAlerts(ppid),
    enabled: Boolean(ppid),
  });
}

export function usePatientAlertRules(ppid: string) {
  return useQuery({
    queryKey: QK.patientAlertRules(ppid),
    queryFn: () => clinicianApi.getAlertRules(ppid),
    enabled: Boolean(ppid),
  });
}

export function useUpsertAlertRules(ppid: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AlertRulePayload) =>
      clinicianApi.upsertAlertRules(ppid, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.patientAlertRules(ppid) }),
  });
}

export function useUpsertProgram(ppid: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProgramPayload) =>
      clinicianApi.upsertProgram(ppid, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: QK.patientDashboard(ppid) }),
  });
}

// ============================================================================
// Self-tracking (Patient)
// ============================================================================

export function useRecordNRS() {
  return useMutation({
    mutationFn: (payload: NRSPayload) => trackingApi.recordNRS(payload),
  });
}

export function useRecordODI() {
  return useMutation({
    mutationFn: (payload: ODIPayload) => trackingApi.recordODI(payload),
  });
}

export function useRecordAdherence() {
  return useMutation({
    mutationFn: (payload: AdherencePayload) =>
      trackingApi.recordAdherence(payload),
  });
}

// ============================================================================
// Patient program
// ============================================================================

export function useCurrentProgram() {
  return useQuery({
    queryKey: QK.currentProgram,
    queryFn: () => programApi.getCurrentProgram(),
  });
}

// ============================================================================
// Reports
// ============================================================================

export function useCreateReport(ppid: string) {
  return useMutation({
    mutationFn: (format: ReportFormat) => reportApi.createRequest(ppid, format),
  });
}

export function useReportStatus(reportId: number | null) {
  return useQuery({
    queryKey: ["report", reportId],
    queryFn: () => reportApi.getStatus(reportId!),
    enabled: reportId !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "GENERATED" || status === "FAILED") return false;
      return 3000;
    },
  });
}

// ============================================================================
// Admin
// ============================================================================

export function useClinicians() {
  return useQuery({
    queryKey: QK.clinicians,
    queryFn: () => adminApi.listClinicians(),
  });
}

export function useCreateClinician() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateClinicianPayload) =>
      adminApi.createClinician(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.clinicians }),
  });
}

export function useUpdateClinician() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: number;
      payload: UpdateClinicianPayload;
    }) => adminApi.updateClinician(userId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.clinicians }),
  });
}

export function useAuditEvents(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: QK.auditEvents(params),
    queryFn: () =>
      adminApi.getAuditEvents(
        params as { event_type?: string; actor_id?: number }
      ),
  });
}
