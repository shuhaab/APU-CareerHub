import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { JobCard } from "@/components/job-card";
import { DashboardRefresh } from "@/components/dashboard-refresh";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { enforcePageRole } from "@/lib/auth/server";
import type { ApplicationStatus } from "@/types";
import { getPublishedJobs, getStudentApplications, getStudentDocuments } from "@/lib/data/firestore";

export const dynamic = "force-dynamic";

const nextStep: Record<ApplicationStatus, string> = {
  submitted: "Awaiting department review",
  under_review: "Under review by the department",
  shortlisted: "Shortlisted — the department will contact you",
  interview: "Interview stage — check the application for details",
  offered: "Offer received — respond in the application",
  rejected: "No further steps — this application was not successful",
  withdrawn: "No further steps — you withdrew this application",
};

export default async function StudentDashboard() {
  const user = await enforcePageRole("student");
  const [jobs, studentApplications, documents] = await Promise.all([getPublishedJobs(), getStudentApplications(user.uid), getStudentDocuments(user.uid, true)]);
  const completionFields = [user.profile.fullName, user.profile.studentId, user.profile.programme, user.profile.phone, user.profile.bio, user.profile.skills?.length, user.profile.availability, user.profile.availableFrom];
  const completion = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);
  const missingProfileDetails = [
    [user.profile.phone, "phone number"],
    [user.profile.bio, "short introduction"],
    [user.profile.skills?.length, "skills"],
    [user.profile.availability, "weekly availability"],
    [user.profile.availableFrom, "available-from date"],
  ].filter(([value]) => !value).map(([, label]) => label);
  const profileSkills = new Set((user.profile.skills ?? []).map((skill) => skill.toLowerCase()));
  const matchScore = (job: (typeof jobs)[number]) => job.skills.filter((skill) => profileSkills.has(skill.toLowerCase())).length;
  const appliedStatuses = Object.fromEntries(studentApplications.map((application) => [application.jobId, application.currentStatus]));
  const recommendedJobs = [...jobs].sort((a, b) => matchScore(b) - matchScore(a));
  return (
    <div className="space-y-8">
      <DashboardHeading
        eyebrow={`${new Intl.DateTimeFormat("en-MY", { weekday: "long", day: "numeric", month: "long" }).format(new Date())} · ${user.profile.studentId} · ${user.profile.programme}`}
        title={`Welcome, ${user.profile.fullName.split(" ")[0]}`}
        description="Keep your applications moving and discover roles selected for your profile."
        actions={<><Button asChild><Link href="/student/jobs">Find a job <ArrowRight className="size-4" /></Link></Button><DashboardRefresh /></>}
      />

      <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <div className="flex items-center justify-between gap-4">
            <div><h2 className="text-[22px] text-foreground">Your applications</h2><p className="mt-1 text-sm text-muted-foreground">Your most recent application updates.</p></div>
            <Button variant="ghost" size="sm" asChild><Link href="/student/applications">View all <ArrowRight className="size-4" /></Link></Button>
          </div>
          <div className="mt-3 grid gap-2">
            {studentApplications.slice(0, 4).map((application) => {
              const next = ["interview", "offered"].includes(application.currentStatus);
              return (
                <Link href={`/student/applications/${application.id}`} key={application.id} className={`flex flex-col gap-2 p-4 hover:bg-muted sm:min-h-14 sm:flex-row sm:items-center sm:gap-4 ${next ? "border-2 border-foreground bg-popover" : "border border-border bg-card"}`}>
                  <div className="min-w-0 flex-1"><p className="font-bold text-foreground">{application.jobTitle}</p><p className="text-[13px] text-muted-foreground">{application.department}</p></div>
                  <div className="sm:w-64"><StatusBadge status={application.currentStatus} /><p className={`text-[13px] ${next ? "font-semibold text-destructive" : "text-muted-foreground"}`}>{nextStep[application.currentStatus]}</p><p className="text-[13px] text-muted-foreground">Applied {application.submittedAt}</p></div>
                  <ArrowRight className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
                </Link>
              );
            })}
            {studentApplications.length === 0 && <p className="border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">You have not submitted an application yet.</p>}
          </div>
        </div>

        <aside className="grid h-fit gap-6 border border-border bg-card p-4">
          <div>
            <h2 className="text-lg text-foreground">Documents</h2>
            <p className="mt-2 flex justify-between text-sm font-semibold"><span>{documents.length} of 20 stored</span><Link href="/student/documents" className="-my-2 inline-flex min-h-11 items-center underline underline-offset-4">Manage</Link></p>
            <Progress value={documents.length} max={20} aria-label="Documents stored" className="mt-2" />
            <ul className="mt-2 text-[13px] text-muted-foreground">{documents.filter((document) => !document.pendingDeletion).slice(0, 3).map((document) => <li key={document.id} className="truncate">{document.originalName}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-lg text-foreground">Profile strength</h2>
            <p className="mt-2 flex justify-between text-sm font-semibold"><span>{completion}% complete</span><Link href="/student/profile" className="-my-2 inline-flex min-h-11 items-center underline underline-offset-4">Complete profile</Link></p>
            <Progress value={completion} aria-label="Profile completion" className="mt-2" />
            <p className="mt-2 text-[13px] text-muted-foreground">{missingProfileDetails.length > 0 ? `Add your ${missingProfileDetails.slice(0, 2).join(" and ")} to strengthen your applications.` : "Your student profile contains all recommended information."}</p>
          </div>
        </aside>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4"><div><h2 className="text-[22px] text-foreground">Open vacancies for you</h2><p className="mt-1 text-sm text-muted-foreground">{profileSkills.size > 0 ? "Ordered by skills shared with your profile." : "Add skills to your profile for more relevant recommendations."}</p></div><Button variant="outline" size="sm" asChild className="hidden sm:flex"><Link href="/student/jobs">View all jobs</Link></Button></div>
        <div className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{recommendedJobs.slice(0, 3).map((job, index) => <JobCard key={job.id} job={job} compact stockIndex={index} appliedStatus={appliedStatuses[job.id]} />)}{jobs.length === 0 && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No published opportunities are currently available.</p>}</div>
      </section>
    </div>
  );
}
