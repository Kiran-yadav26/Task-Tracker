import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function ProtectedTasksLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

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
