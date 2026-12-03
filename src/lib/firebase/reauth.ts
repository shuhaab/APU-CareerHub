import { EmailAuthProvider, getMultiFactorResolver, reauthenticateWithCredential, TotpMultiFactorGenerator, type MultiFactorError } from "firebase/auth";
import { getFirebaseAuth } from "./client";

export async function reauthenticate(password: string, otp: string | null): Promise<string> {
  const auth = getFirebaseAuth();
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user?.email) throw new Error("Sign in again.");
  let credential;
  try {
    credential = await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === "auth/multi-factor-auth-required")) throw error;
    const resolver = getMultiFactorResolver(auth, error as MultiFactorError);
    const factor = resolver.hints.find((hint) => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID);
    if (!factor || typeof otp !== "string") throw error;
    credential = await resolver.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(factor.uid, otp));
  }
  return credential.user.getIdToken();
}
