"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function RootPage() {
  const router = useRouter();
  // Read role only after client-side hydration is complete
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Zustand persist rehydrates from sessionStorage after mount.
    // We wait one tick to let that happen before reading state.
    setHydrated(true);
  }, []);

  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (!hydrated) return;
    if (!role) {
      router.replace("/auth/login");
      return;
    }
    switch (role) {
      case "PATIENT":
        router.replace("/patient/dashboard");
        break;
      case "CLINICIAN":
        router.replace("/clinician/dashboard");
        break;
      case "ADMIN":
        router.replace("/admin/clinicians");
        break;
      default:
        router.replace("/auth/login");
    }
  }, [hydrated, role, router]);

  // Show a loading spinner while we figure out where to send the user
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div className="spinner" />
    </div>
  );
}
