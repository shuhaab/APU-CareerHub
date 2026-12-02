import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, Clock3, MapPin } from "lucide-react";
import { ApplicationForm } from "@/components/application-form";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { enforcePageRole } from "@/lib/auth/server";
import { getPublicJobById, getStudentDocuments } from "@/lib/data/firestore";

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await enforcePageRole("student");
  const { id } = await params;
  const [documents, job] = await Promise.all([getStudentDocuments(user.uid), getPublicJobById(id)]);
  if (!job) notFound();
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8 lg:px-10">
        <Button variant="ghost" asChild className="-ml-3 text-muted-foreground"><Link href={`/jobs/${job.id}`}><ArrowLeft className="size-4" /> Back to job details</Link></Button>
        <div className="dark-surface mt-6 bg-felt p-6 text-sidebar-foreground sm:p-8">
          <h1 className="text-4xl sm:text-5xl">{job.title}</h1><p className="mt-2 text-sidebar-foreground/85">{job.department}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-sidebar-foreground/85"><span className="flex items-center gap-2"><MapPin className="size-4" />{job.location}</span><span className="flex items-center gap-2"><Clock3 className="size-4" />Deadline {job.deadline}</span><span className="flex items-center gap-2"><BriefcaseBusiness className="size-4" />{job.employmentType}</span></div>
        </div>
        <div className="mt-7"><ApplicationForm job={job} documents={documents} /></div>
      </main>
    </div>
  );
}
