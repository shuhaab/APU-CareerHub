"use server";

import { cookies } from "next/headers";
import type { ActionResult } from "@/app/actions/applications";
import { deleteAccount } from "@/lib/account-delete";
import { freshIdentity } from "@/lib/auth/fresh";
import { requireActionRole } from "@/lib/auth/server";
import { validId } from "@/lib/http/input";
import { enforceRateLimit, RateLimitError } from "@/lib/http/rate-limit";

export async function deleteAccountAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await requireActionRole(["student", "employer", "admin"]);
    await enforceRateLimit("account-delete", actor.uid, 5);
    if (formData.get("confirm") !== "DELETE") return { ok: false, error: "Type DELETE to confirm." };
    let identity;
    try {
      identity = await freshIdentity(formData.get("reauthToken"), actor);
    } catch {
      identity = null;
    }
    if (!identity) return { ok: false, error: "Please sign in again to confirm it is you." };

    let uid = actor.uid;
    const target = formData.get("userId");
    if (target !== null && target !== "") {
      if (actor.role !== "admin" || !validId(target)) return { ok: false, error: "This account cannot be deleted." };
      uid = target;
    }
    await deleteAccount(uid, actor.uid);
    if (uid === actor.uid) {
      const jar = await cookies();
      jar.delete("apu_session");
      jar.delete("apu_onboarding");
    }
    return { ok: true, id: uid };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimitError ? error.message : "The account could not be deleted. Please try again." };
  }
}
