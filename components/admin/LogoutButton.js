"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <button type="button" className="a-nav__link a-nav__logout" onClick={logout}>
      <LogOut size={17} aria-hidden="true" /> Sign out
    </button>
  );
}
