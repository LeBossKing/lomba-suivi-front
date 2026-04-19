"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  useAuthStore,
  selectIsPatient,
  selectConsentAccepted,
} from "@/store/authStore";
import { useLogout } from "@/hooks/queries";

const NAV = [
  { href: "/patient/dashboard", label: "Tableau de bord" },
  { href: "/patient/nrs", label: "Douleur NRS" },
  { href: "/patient/odi", label: "Questionnaire ODI" },
  { href: "/patient/adherence", label: "Adhérence" },
  { href: "/patient/program", label: "Programme" },
];

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isPatient = useAuthStore(selectIsPatient);
  const consentAccepted = useAuthStore(selectConsentAccepted);
  const ppid = useAuthStore((s) => s.user?.ppid);
  const logout = useLogout();

  useEffect(() => {
    if (!isPatient) {
      router.replace("/auth/login");
      return;
    }
    // Consent gate: if not accepted and not already on the consent page
    if (!consentAccepted && pathname !== "/patient/consent") {
      router.replace("/patient/consent");
    }
  }, [isPatient, consentAccepted, pathname, router]);

  if (!isPatient) return null;

  return (
    <div style={{ display: "flex" }}>
      {/* Sidebar */}
      <nav className="sidebar">
        <div className="sidebar-logo">LBP Rehab</div>

        {consentAccepted &&
          NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link${pathname === link.href ? " active" : ""}`}
            >
              {link.label}
            </Link>
          ))}

        <div style={{ marginTop: "auto", paddingTop: "1rem" }}>
          {ppid && (
            <div
              style={{
                fontSize: ".7rem",
                color: "rgba(255,255,255,.4)",
                marginBottom: ".75rem",
                lineHeight: 1.4,
              }}
            >
              PPID
              <br />
              <span
                style={{
                  fontFamily: "monospace",
                  color: "rgba(255,255,255,.7)",
                  wordBreak: "break-all",
                }}
              >
                {ppid}
              </span>
            </div>
          )}
          <button
            className="sidebar-link"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer" }}
            onClick={() => logout.mutate()}
          >
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="main-with-sidebar">{children}</main>
    </div>
  );
}
