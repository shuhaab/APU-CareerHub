// Pure implementation; src/lib/email.ts re-exports it with `server-only` so tests can import this file.
export type EmailMessage = { to: string; subject: string; text: string };
export type EmailResult = "sent" | "logged" | "skipped" | "failed";
type Deps = { fetch?: typeof fetch; env?: NodeJS.ProcessEnv; log?: (line: string) => void };

export async function sendEmail(
  message: EmailMessage,
  { fetch: doFetch = fetch, env = process.env, log = console.log }: Deps = {},
): Promise<EmailResult> {
  const to = message.to.trim();
  if (!to) return "skipped";
  const subject = message.subject.replace(/[\r\n]+/g, " ").trim().slice(0, 150);
  const { BREVO_API_KEY: apiKey, EMAIL_FROM: from } = env;

  if (!apiKey || !from) {
    if (env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1") {
      log(`[email] to=${to} subject=${subject}`);
      return "logged";
    }
    log("[email] not configured; skipped");
    return "skipped";
  }

  try {
    const res = await doFetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ sender: { email: from }, to: [{ email: to }], subject, textContent: message.text }),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return "sent";
    log(`[email] send failed status=${res.status}`);
  } catch {
    log("[email] send failed status=error");
  }
  return "failed";
}
