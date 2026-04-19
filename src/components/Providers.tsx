"use client";

// All client-only providers live here so the root layout stays a
// Server Component. This avoids the Zustand sessionStorage
// hydration mismatch that causes phantom redirects.

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
