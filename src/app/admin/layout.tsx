"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore, selectIsAdmin } from "@/store/authStore";
import { useLogout } from "@/hooks/queries";

const NAV = [
  { href: "/admin/clinicians", label: "Comptes cliniciens" },
  { href: "/admin/audit", label: "Journal d'audit" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = useAuthStore(selectIsAdmin);
  const logout = useLogout();

  useEffect(() => {
    if (!isAdmin) router.replace("/auth/login");
  }, [isAdmin, router]);

  if (!isAdmin) return null;

  return (
    <div style={{ display: "flex" }}>
      <nav className="sidebar">
        <div className="sidebar-logo">LBP Admin</div>
        <div
          style={{
            fontSize: ".7rem",
            color: "rgba(255,255,255,.4)",
            marginBottom: "1.5rem",
            textTransform: "uppercase",
            letterSpacing: ".08em",
          }}
        >
          Administration
        </div>

        {NAV.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`sidebar-link${pathname.startsWith(link.href) ? " active" : ""}`}
          >
            {link.label}
          </Link>
        ))}

        <div style={{ marginTop: "auto" }}>
          <button
            className="sidebar-link"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer" }}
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
