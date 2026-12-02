import { ShieldCheck } from "lucide-react";
import { DashboardHeading } from "@/components/app-shell";
import { DocumentManager } from "@/components/document-manager";
import { DocumentUploader } from "@/components/document-uploader";
import { enforcePageRole } from "@/lib/auth/server";
import { getStudentDocuments } from "@/lib/data/firestore";

export default async function DocumentsPage() {
  const user = await enforcePageRole("student");
  const documents = await getStudentDocuments(user.uid, true);
  return (
    <div className="space-y-7">
      <DashboardHeading title="My documents" description="Manage the CV and supporting documents used in your applications." />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="border border-border bg-card p-6">
          <div><h2 className="font-bold text-foreground">Upload a new document</h2><p className="mt-1 text-sm text-muted-foreground">Files are stored privately and shared only with authorized reviewers.</p></div>
          <div className="mt-6"><DocumentUploader /></div>
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="font-bold text-foreground">Saved documents</h2>
            <DocumentManager documents={documents} ownerId={user.uid} />
          </div>
        </section>
        <aside className="h-fit border border-border bg-card p-6">
          <ShieldCheck className="size-6" aria-hidden="true" />
          <h2 className="mt-4 font-bold text-foreground">Private by default</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Direct Cloud Storage access is fully closed. The portal server checks ownership and application relationships before handling every upload or download.</p>
          <ul className="mt-5 grid gap-3 text-sm text-muted-foreground"><li>• Maximum file size: 5 MB</li><li>• Supported: PDF, DOCX</li><li>• Rename or delete unused documents</li><li>• Submitted documents are retained with their applications</li></ul>
        </aside>
      </div>
    </div>
  );
}
