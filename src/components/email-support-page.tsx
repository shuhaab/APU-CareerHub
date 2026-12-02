import { ExternalLink, Mail, MessageSquareText, ShieldCheck } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { GMAIL_SUPPORT_URL, SUPPORT_EMAIL } from "@/lib/support";
import type { UserRole } from "@/types";

const descriptions: Record<UserRole, string> = {
  student: "Get help with your profile, documents, job applications, or application status.",
  employer: "Get help with employer access, vacancies, applicant reviews, or account settings.",
  admin: "Get help with account access, approvals, administrative actions, or portal configuration.",
};

export function EmailSupportPage({ role }: { role: UserRole }) {
  return (
    <div className="space-y-7">
      <DashboardHeading title="Help & support" description={descriptions[role]} />

      <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="border border-border bg-card p-6 sm:p-8">
          <Mail className="size-7" aria-hidden="true" />
          <h2 className="mt-5 text-xl font-bold text-foreground">Contact email support</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            If you need assistance, send an email describing what you were trying to do, what happened, and any error message you received.
          </p>

          <div className="mt-6 border border-border bg-muted p-4">
            <p className="text-xs font-semibold text-muted-foreground">Support email</p>
            <a href={GMAIL_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 break-all font-semibold underline underline-offset-4">
              {SUPPORT_EMAIL}<ExternalLink className="size-4 shrink-0" />
            </a>
          </div>

          <Button asChild className="mt-6 h-10 px-4">
            <a href={GMAIL_SUPPORT_URL} target="_blank" rel="noopener noreferrer"><Mail className="size-4" /> Open Gmail</a>
          </Button>
        </div>

        <aside className="h-fit border border-border bg-card p-6">
          <MessageSquareText className="size-6" />
          <h2 className="mt-4 font-bold">What to include</h2>
          <ul className="mt-4 grid gap-3 text-sm leading-6 text-muted-foreground">
            <li>• Your registered account email and role</li>
            <li>• The page or feature you were using</li>
            <li>• A clear description of the problem</li>
            <li>• The exact error message, if available</li>
          </ul>
          <div className="mt-6 flex gap-3 border-t border-border pt-5 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" /><p>Never send your password, temporary password, authentication code, or private documents by email.</p></div>
        </aside>
      </section>
    </div>
  );
}
