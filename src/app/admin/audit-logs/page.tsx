import { enforcePageRole } from "@/lib/auth/server";
import { Activity, BriefcaseBusiness, FileCheck2, LogIn, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { getAuditLogs } from "@/lib/data/firestore";

function presentation(action: string) {
  if (action.startsWith("authentication.")) return { icon: LogIn, label: action.endsWith("signed_in") ? "User signed in" : "User signed out", type: "Authentication" };
  if (action === "admin.created") return { icon: UserCheck, label: "Administrator account created", type: "Access" };
  if (action === "employer.approved") return { icon: UserCheck, label: "Employer access approved", type: "Access" };
  if (action.startsWith("vacancy.")) return { icon: BriefcaseBusiness, label: action.replaceAll(".", " "), type: "Vacancy" };
  if (action.startsWith("application.")) return { icon: FileCheck2, label: action.replaceAll(".", " "), type: "Application" };
  if (action.startsWith("support.")) return { icon: Mail, label: "Support request submitted", type: "Support" };
  if (action.startsWith("user.")) return { icon: ShieldCheck, label: action.replaceAll(".", " "), type: "User" };
  return { icon: Activity, label: action.replaceAll(".", " "), type: "System" };
}

export default async function AuditLogsPage() {
  await enforcePageRole("admin");
  const logs = await getAuditLogs();
  return (
    <div className="space-y-7">
      <DashboardHeading title="Audit logs" description="Review important security, access, vacancy, and application actions recorded by the portal." />
      <section className="border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead><tr className="border-b-2 border-foreground"><th scope="col" className="p-3 font-bold">Action</th><th scope="col" className="p-3 font-bold">Type</th><th scope="col" className="p-3 font-bold">Actor</th><th scope="col" className="p-3 font-bold">Record</th><th scope="col" className="p-3 font-bold">Time</th></tr></thead>
            <tbody>
              {logs.map((log) => {
                const item = presentation(log.action);
                return <tr key={log.id} className="border-b border-border last:border-b-0"><td className="p-3 align-top"><span className="flex items-center gap-2 font-semibold capitalize text-foreground"><item.icon className="size-4 shrink-0" aria-hidden="true" />{item.label}</span></td><td className="p-3 align-top"><Badge variant="secondary">{item.type}</Badge></td><td className="p-3 align-top font-medium">{log.actorName}</td><td className="p-3 align-top text-muted-foreground">{log.entityType} {log.entityId}</td><td className="p-3 align-top"><time className="tabular-nums text-muted-foreground">{log.createdAt}</time></td></tr>;
              })}
            </tbody>
          </table>
        </div>
        {logs.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No audited activity has been recorded yet.</p>}
      </section>
    </div>
  );
}
