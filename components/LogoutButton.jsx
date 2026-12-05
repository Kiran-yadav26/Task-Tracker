"use client";

import { useRouter } from "next/navigation";
import { logoutLocalAccount } from "@/utils/localAuth";

export default function LogoutButton() {
  const router = useRouter();

  function logout() {
    logoutLocalAccount();
    router.replace("/login");
    router.refresh();
  }

  return <button className="auth-logout" onClick={logout}>Sign out</button>;
}
