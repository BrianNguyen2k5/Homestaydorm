"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { verifySession } from "@/features/auth/api";
import {
  clearSession,
  getStoredSession,
  roleTitle,
  roleToContractRole,
  SESSION_EXPIRED_EVENT,
} from "@/features/auth/auth-storage";
import type { AuthUser } from "@/features/auth/types";
import { WorkspaceRecordsProvider } from "../state/WorkspaceRecordsProvider";
import type { UserAccount } from "../types";

const WorkspaceSessionContext = createContext<{
  currentUser: UserAccount;
  onLogout: () => void;
} | null>(null);

export function WorkspaceSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null | undefined>();
  const [verificationFailed, setVerificationFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function checkSession() {
      const stored = getStoredSession();
      if (!stored) {
        startTransition(() => setUser(null));
        return;
      }

      try {
        const verified = await verifySession(
          stored.accessToken,
          AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
        );
        if (controller.signal.aborted) return;
        if (!verified || !roleToContractRole(verified.role)) {
          clearSession();
          setUser(null);
          return;
        }
        setUser(verified);
      } catch {
        if (!controller.signal.aborted) setVerificationFailed(true);
      }
    }
    void checkSession();
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (user === null) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [pathname, router, user]);

  useEffect(() => {
    const expireSession = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession);
  }, []);

  function onLogout() {
    clearSession();
    router.replace("/login");
  }

  if (verificationFailed) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f3f4f6] p-4 text-sm text-[#111827]">
        <p role="alert">
          Không thể kiểm tra phiên đăng nhập. Vui lòng thử lại.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            className="rounded bg-neutral-900 px-4 py-2 text-white"
            onClick={() => {
              setVerificationFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            Thử lại
          </button>
          <button
            type="button"
            className="rounded border px-4 py-2"
            onClick={onLogout}
          >
            Về trang đăng nhập
          </button>
        </div>
      </main>
    );
  }

  const role = user ? roleToContractRole(user.role) : null;
  if (!user || !role) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f3f4f6] text-sm font-bold text-[#111827]">
        {user === undefined
          ? "Đang kiểm tra phiên đăng nhập..."
          : "Đang mở trang đăng nhập..."}
      </main>
    );
  }

  const currentUser: UserAccount = {
    id: user.id,
    name: user.fullName,
    email: user.email,
    role,
    title: roleTitle(user.role),
  };

  return (
    <WorkspaceSessionContext.Provider value={{ currentUser, onLogout }}>
      <WorkspaceRecordsProvider key={user.id} role={currentUser.role}>
        {children}
      </WorkspaceRecordsProvider>
    </WorkspaceSessionContext.Provider>
  );
}

export function useWorkspaceSession() {
  const session = useContext(WorkspaceSessionContext);
  if (!session) throw new Error("WorkspaceSession is required");
  return session;
}
