"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";
import {
  clearSession,
  getStoredSession,
  roleTitle,
  roleToContractRole,
} from "@/features/auth/auth-storage";
import type { AuthSession } from "@/features/auth/types";
import { RoleDashboard } from "./RoleDashboard";

export function ContractRoute() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const storedSession = getStoredSession();

    if (!storedSession) {
      router.replace("/login");
      startTransition(() => {
        setChecking(false);
      });
      return;
    }

    startTransition(() => {
      setSession(storedSession);
      setChecking(false);
    });
  }, [router]);

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f3f4f6] text-sm font-bold text-[#111827]">
        Đang kiểm tra phiên đăng nhập...
      </main>
    );
  }

  if (!session) return null;

  const role = roleToContractRole(session.user.role);

  return (
    <RoleDashboard
      currentUser={{
        id: session.user.id,
        name: session.user.fullName,
        email: session.user.email,
        role,
        title: roleTitle(session.user.role),
      }}
      onLogout={() => {
        clearSession();
        router.replace("/login");
      }}
      role={role}
    />
  );
}
