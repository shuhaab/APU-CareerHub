import { enforcePageRole } from "@/lib/auth/server";
import Link from "next/link";
import { DashboardHeading } from "@/components/app-shell";
import { DashboardRefresh } from "@/components/dashboard-refresh";
import { Button } from "@/components/ui/button";
import { getAllApplications, getAllJobs, getAllUsers } from "@/lib/data/firestore";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await enforcePageRole("admin");
  const [jobs, applications, users] = await Promise.all([getAllJobs(), getAllApplications(), getAllUsers()]);
  const pendingJobs = jobs.filter((job) => job.status === "pending_approval");
  const pendingEmployers = users.filter((user) => user.requestedRole === "employer" && !user.approved);
  const approvals = [
    ...pendingJobs.map((job) => ({ title: job.title, meta: `${job.department} · Vacancy approval`, type: "job", href: "/admin/vacancies" })),
    ...pendingEmployers.map((user) => ({ title: user.fullName, meta: `${user.department} · Employer access request`, type: "employer", href: "/admin/users" })),
  ];
  return (
    <div className="space-y-8">
      <DashboardHeading title="Portal health and oversight" description="Review pending approvals, monitor employment activity, and protect a consistent process across APU." actions={<DashboardRefresh />} />
        <section className="border border-border bg-card" aria-labelledby="pending-approvals">
          <header className="flex items-center justify-between gap-3 border-b-2 border-foreground p-5"><div><h2 id="pending-approvals" className="text-2xl text-foreground">Pending approvals · {approvals.length}</h2><p className="mt-1 text-sm text-muted-foreground">{pendingJobs.length} vacanc{pendingJobs.length === 1 ? "y" : "ies"} and {pendingEmployers.length} employer request{pendingEmployers.length === 1 ? "" : "s"} need an administrator decision.</p></div></header>
          <ul>{approvals.slice(0, 5).map((item, index) => <li key={`${item.type}-${item.title}`} className={`flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-b-0 ${index === 0 ? "m-2 border-2 border-foreground" : ""}`}><i aria-hidden="true" className="size-3 shrink-0 rounded-full bg-pin-red" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.meta}</p></div><Button variant="outline" size="sm" asChild><Link href={item.href}>Review</Link></Button></li>)}</ul>
          {approvals.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No approvals are waiting.</p>}
        </section>
      <p className="text-sm text-muted-foreground">Portal records: {jobs.filter((job) => job.status === "published").length} published of {jobs.length} vacancies · {applications.filter((item) => !["rejected", "withdrawn"].includes(item.currentStatus)).length} active of {applications.length} applications · {users.length} users.</p>
    </div>
  );
}
