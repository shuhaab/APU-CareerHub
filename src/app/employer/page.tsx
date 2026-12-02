import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { DashboardRefresh } from "@/components/dashboard-refresh";
import { StatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { enforcePageRole } from "@/lib/auth/server";
import { getEmployerApplications, getEmployerJobs } from "@/lib/data/firestore";

export const dynamic = "force-dynamic";

export default async function EmployerDashboard() {
  const user = await enforcePageRole("employer");
  const [employerApplications, jobs] = await Promise.all([getEmployerApplications(user.uid), getEmployerJobs(user.uid)]);
  const activeJobs = jobs.filter((job) => job.status === "published");
  const applicantCounts = new Map<string, number>();
  for (const application of employerApplications) {
    applicantCounts.set(application.jobId, (applicantCounts.get(application.jobId) ?? 0) + 1);
  }
  const maxApplicants = Math.max(1, ...applicantCounts.values());
  const awaiting = employerApplications.filter((item) => item.currentStatus === "submitted").length;
  return (
    <div className="space-y-8">
      <DashboardHeading title="Recruitment overview" description="Manage your campus vacancies and keep every applicant moving through a clear review process." actions={<><Button asChild><Link href="/employer/vacancies/new"><Plus className="size-4" /> Create vacancy</Link></Button><DashboardRefresh /></>} />
      <section className="grid gap-6 xl:grid-cols-[1.15fr_.85fr]">
        <section aria-labelledby="recent-applicants">
          <div className="mb-3 flex items-center justify-between gap-3"><div><h2 id="recent-applicants" className="text-xl text-foreground">Awaiting review · {awaiting}</h2><p className="mt-1 text-sm text-muted-foreground">{employerApplications.length} applicant{employerApplications.length === 1 ? "" : "s"} across your vacancies. Latest submissions first.</p></div><Button variant="ghost" size="sm" asChild><Link href="/employer/applications">View all <ArrowRight className="size-4" /></Link></Button></div>
          <div className="grid gap-2">
            {employerApplications.slice(0, 4).map((application) => (
              <Link href={`/employer/applications/${application.id}`} key={application.id} className={`flex min-h-14 items-center gap-3 border bg-card px-4 py-2 hover:bg-muted ${application.currentStatus === "submitted" ? "border-2 border-foreground" : "border-border"}`}>
                <Avatar className="size-10"><AvatarFallback className="bg-muted text-xs font-bold text-foreground">{application.studentName.split(" ").map((part) => part[0]).join("")}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground">{application.studentName}</p><p className="mt-1 truncate text-xs text-muted-foreground">{application.jobTitle} · {application.submittedAt}</p></div>
                <div><StatusBadge status={application.currentStatus} /></div>
              </Link>
            ))}
            {employerApplications.length === 0 && <p className="border border-border bg-card py-8 text-center text-sm text-muted-foreground">No student applications have been submitted yet.</p>}
          </div>
        </section>
        <section aria-labelledby="vacancy-performance" className="h-fit border border-border bg-card p-5">
          <h2 id="vacancy-performance" className="text-xl text-foreground">Open vacancies · {activeJobs.length}</h2><p className="mt-1 text-sm text-muted-foreground">{jobs.length} vacancy record{jobs.length === 1 ? "" : "s"} in total. Applications by vacancy.</p>
          <div className="mt-5 grid gap-5">
            {activeJobs.slice(0, 4).map((job) => {
              const applicants = applicantCounts.get(job.id) ?? 0;
              return (
              <div key={job.id}><div className="flex items-center justify-between gap-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-foreground">{job.title}</p><p className="mt-1 text-xs text-muted-foreground">{applicants} applicant{applicants === 1 ? "" : "s"}</p></div><span className="text-xs font-semibold capitalize text-muted-foreground">{job.status.replaceAll("_", " ")}</span></div><div className="mt-2 h-2 bg-track"><div className="h-full bg-foreground" style={{ width: `${(applicants / maxApplicants) * 100}%` }} /></div></div>
              );
            })}
            {activeJobs.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No vacancies are currently open. Closed vacancies remain available under Manage vacancies.</p>}
          </div>
        </section>
      </section>
    </div>
  );
}
