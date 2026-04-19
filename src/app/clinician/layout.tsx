"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore, selectIsClinician } from "@/store/authStore";
import { useLogout } from "@/hooks/queries";

const NAV = [
  { href: "/clinician/dashboard", label: "Tableau de bord" },
  { href: "/clinician/patients", label: "Mes patients" },
  { href: "/clinician/invitations", label: "Générer invitation" },
];

export default function ClinicianLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isClinician = useAuthStore(selectIsClinician);
  const logout = useLogout();

  useEffect(() => {
    if (!isClinician) router.replace("/auth/login");
  }, [isClinician, router]);

  if (!isClinician) return null;

  return (
    <div style={{ display: "flex" }}>
      <nav className="sidebar">
        <div className="sidebar-logo">LBP Rehab</div>
        <div
          style={{
            fontSize: ".7rem",
            color: "rgba(255,255,255,.4)",
            marginBottom: "1.5rem",
            textTransform: "uppercase",
            letterSpacing: ".08em",
          }}
        >
          Clinicien
        </div>

        {NAV.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`sidebar-link${
              pathname.startsWith(link.href) ? " active" : ""
            }`}
          >
            {link.label}
          </Link>
        ))}

        <div style={{ marginTop: "auto" }}>
          <button
            className="sidebar-link"
            style={{
              width: "100%",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => logout.mutate()}
          >
            Déconnexion
          </button>
        </div>
      </nav>

      <main className="main-with-sidebar">{children}</main>
    </div>
  );
}
