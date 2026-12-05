"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { getLocalSession } from "@/utils/localAuth";

export default function ProtectedTasksLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const session = getLocalSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session);
    setChecked(true);
  }, [router]);

  if (!checked || !user) {
    return (
      <main className="app-shell section">
        <div className="empty-state"><h2>Opening your workspace...</h2></div>
      </main>
    );
  }

  return (
    <>
      <div className="auth-topbar">
        <span>Signed in as <strong>{user.name}</strong></span>
        <LogoutButton />
      </div>
      {children}
      <style>{`
        .auth-topbar{max-width:1180px;margin:14px auto 0;padding:0 24px;display:flex;align-items:center;justify-content:flex-end;gap:14px;color:#68738a;font-size:12px}
        .auth-topbar strong{color:#26324a}.auth-logout{border:1px solid #e1e5ee;background:#fff;color:#45516a;border-radius:9px;padding:8px 13px;font-size:12px;font-weight:700;cursor:pointer}
        @media(max-width:640px){.auth-topbar{padding:0 16px}}
      `}</style>
    </>
  );
}
