import { enforcePageRole } from "@/lib/auth/server";
import { DashboardHeading } from "@/components/app-shell";
import { JobsExplorer } from "@/components/jobs-explorer";
import { getPublishedJobs, getStudentApplications } from "@/lib/data/firestore";

export default async function StudentJobsPage() {
  const user = await enforcePageRole("student");
  const [jobs, applications] = await Promise.all([getPublishedJobs(), getStudentApplications(user.uid)]);
  const appliedStatuses = Object.fromEntries(applications.map((application) => [application.jobId, application.currentStatus]));
  return <div className="space-y-7"><DashboardHeading title="Find campus jobs" description="Search approved opportunities and find work that fits your study schedule." /><JobsExplorer jobs={jobs} appliedStatuses={appliedStatuses} /></div>;
}
