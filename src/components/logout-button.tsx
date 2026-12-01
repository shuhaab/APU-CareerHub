"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { getFirebaseAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import { cn } from "@/lib/utils";

export function LogoutButton({ compact = false, menuItem = false, className }: { compact?: boolean; menuItem?: boolean; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      if (!(await fetch("/api/session", { method: "DELETE" })).ok) throw new Error("Unable to clear the session.");
      if (isFirebaseClientConfigured) await signOut(getFirebaseAuth());
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
      setBusy(false);
    }
  }

  if (menuItem) {
    return <DropdownMenuItem onClick={logout} disabled={busy}><LogOut className="size-4" /> {busy ? "Signing out…" : "Sign out"}</DropdownMenuItem>;
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className={cn(
        compact
          ? "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
          : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/62 hover:bg-white/7 hover:text-white disabled:opacity-50",
        className,
      )}
    >
      <LogOut className="size-[18px]" /> {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
