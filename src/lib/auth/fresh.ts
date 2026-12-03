import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { hasVerifiedSecondFactor, recentSignIn } from "@/lib/auth/policy";
import type { SessionUser } from "@/lib/auth/server";
import { getAdminAuth } from "@/lib/firebase/admin";

export async function freshIdentity(token: unknown, actor: SessionUser): Promise<DecodedIdToken | null> {
  if (typeof token !== "string" || token.length > 12000) return null;
  const auth = getAdminAuth();
  const identity = await auth.verifyIdToken(token, true);
  if (identity.uid !== actor.uid || !recentSignIn(identity) || identity.email_verified !== true ||
      (actor.role === "admin" && !actor.profile.mustChangePassword && !hasVerifiedSecondFactor(identity, (await auth.getUser(actor.uid)).multiFactor?.enrolledFactors ?? []))) {
    return null;
  }
  return identity;
}
