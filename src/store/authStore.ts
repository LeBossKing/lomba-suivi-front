/**
 * store/authStore.ts
 *
 * Zustand store for authentication state.
 *
 * The backend uses Django Session auth — there is no JWT to store locally.
 * We persist a lightweight user record (role + ppid) in sessionStorage so
 * it survives page refreshes but is cleared on tab close, matching the
 * backend's session-cookie behaviour.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Role } from "@/types";

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------

interface AuthState {
  /** null means unauthenticated / not yet fetched */
  user: {
    role: Role;
    ppid?: string; // only populated for PATIENT
  } | null;

  /** Whether the patient has accepted the current consent version */
  consentAccepted: boolean;

  // ── actions ──────────────────────────────────────────────────────────────
  setUser: (user: AuthState["user"]) => void;
  setConsentAccepted: (value: boolean) => void;
  clearAuth: () => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      consentAccepted: false,

      setUser: (user) => set({ user }),
      setConsentAccepted: (value) => set({ consentAccepted: value }),
      clearAuth: () => set({ user: null, consentAccepted: false }),
    }),
    {
      name: "lbp-auth",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

// ---------------------------------------------------------------------------
// Selectors (avoid inline object comparisons in components)
// ---------------------------------------------------------------------------

export const selectUser = (s: AuthState) => s.user;
export const selectRole = (s: AuthState) => s.user?.role ?? null;
export const selectIsAuthenticated = (s: AuthState) => s.user !== null;
export const selectConsentAccepted = (s: AuthState) => s.consentAccepted;
export const selectIsPatient = (s: AuthState) => s.user?.role === "PATIENT";
export const selectIsClinician = (s: AuthState) =>
  s.user?.role === "CLINICIAN";
export const selectIsAdmin = (s: AuthState) => s.user?.role === "ADMIN";
