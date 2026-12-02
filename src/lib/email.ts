import "server-only";
import { getAdminDb } from "@/lib/firebase/admin";
import { appOrigin } from "@/lib/http/input";
import { sendEmail } from "./email-send";

export { sendEmail };
export type { EmailMessage, EmailResult } from "./email-send";

// Collapses newlines and repeated spaces in user-written text before it goes into an email.
export const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

// Best effort: a missing profile or address skips the email, and nothing here can fail the caller.
export async function notifyUser(uid: string, subject: string, text: string, path: string): Promise<void> {
  try {
    const origin = appOrigin();
    if (!origin) return; // a relative link would be useless in an email
    const email = (await getAdminDb().collection("users").doc(uid).get()).get("email");
    if (typeof email === "string" && email.trim()) await sendEmail({ to: email, subject: oneLine(subject), text: `${text} ${origin}${path}` });
  } catch {
    console.log("[email] could not send notification");
  }
}
