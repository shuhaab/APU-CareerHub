import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { enforcePageRole } from "@/lib/auth/server";
import { getStudentApplications } from "@/lib/data/firestore";
import type { Application } from "@/types";

function ApplicationList({ applications, showClosed = false }: { applications: Application[]; showClosed?: boolean }) {
  const rows = applications.filter((item) => showClosed ? ["rejected", "withdrawn"].includes(item.currentStatus) : !["rejected", "withdrawn"].includes(item.currentStatus));
  return (
    <div className="mt-5 grid gap-2">
      {rows.map((application) => (
        <article key={application.id} className={`p-4 ${["interview", "offered"].includes(application.currentStatus) ? "border-2 border-foreground bg-popover" : "border border-border bg-card"}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1"><h2 className="font-bold text-foreground">{application.jobTitle}</h2><p className="text-[13px] text-muted-foreground">{application.department}</p></div>
            <div className="sm:w-48"><StatusBadge status={application.currentStatus} /><p className="text-[13px] text-muted-foreground">Submitted {application.submittedAt}</p></div>
            <Button variant="outline" asChild><Link href={`/student/applications/${application.id}`}>View progress <ArrowRight className="size-4" /></Link></Button>
          </div>
        </article>
      ))}
      {rows.length === 0 && <p className="border border-dashed border-border bg-card px-5 py-12 text-center text-sm text-muted-foreground">No applications in this category.</p>}
    </div>
  );
}

export default async function StudentApplicationsPage() {
  const user = await enforcePageRole("student");
  const applications = await getStudentApplications(user.uid);
  return (
    <div>
      <DashboardHeading title="My applications" description="Follow every application from submission through the final decision." />
      <Tabs defaultValue="active" className="mt-7">
        <TabsList><TabsTrigger value="active">Active applications</TabsTrigger><TabsTrigger value="closed">Previous applications</TabsTrigger></TabsList>
        <TabsContent value="active"><ApplicationList applications={applications} /></TabsContent>
        <TabsContent value="closed"><ApplicationList applications={applications} showClosed /></TabsContent>
      </Tabs>
    </div>
  );
}
