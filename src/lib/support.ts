export function supportEmail(value: string | undefined) {
  const email = value?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("NEXT_PUBLIC_SUPPORT_EMAIL must be set to a valid email address");
  return email;
}

// Literal process.env access so Next inlines it into client bundles.
export const SUPPORT_EMAIL = supportEmail(process.env.NEXT_PUBLIC_SUPPORT_EMAIL);
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`;
