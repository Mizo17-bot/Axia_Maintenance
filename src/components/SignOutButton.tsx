"use client";

import { useRouter } from "next/navigation";
import { btnOutline } from "@/lib/ui/interactive";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      className={`${btnOutline} px-3 py-2`}
    >
      Déconnexion
    </button>
  );
}
