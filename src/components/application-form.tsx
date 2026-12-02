"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Send } from "lucide-react";
import { toast } from "sonner";
import type { PublicJob, StoredDocument } from "@/types";
import { submitApplicationAction } from "@/app/actions/applications";
import { DocumentUploader } from "@/components/document-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

export function ApplicationForm({ job, documents }: { job: PublicJob; documents: StoredDocument[] }) {
  const [submitted, setSubmitted] = useState(false);
  const [existing, setExisting] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");

  if (submitted) {
    return (
      <div className="border border-foreground bg-card p-8 text-center">
        <span className="mx-auto grid size-16 place-items-center bg-lime text-foreground"><CheckCircle2 className="size-8" /></span>
        <h2 className="mt-5 text-4xl text-foreground">Application submitted</h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Your application was securely saved and is now available to the authorized employer.</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Button asChild className="h-11 px-5"><Link href="/student/applications">View my applications <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" className="h-11 px-5"><Link href="/student/jobs">Find another role</Link></Button></div>
      </div>
    );
  }

  return (
    <form onSubmit={async (event) => {
      event.preventDefault();
      setSubmitting(true);
      const result = await submitApplicationAction(new FormData(event.currentTarget));
      setSubmitting(false);
      if (!result.ok) {
        setExisting(result.id);
        return toast.error(result.error ?? "Application submission failed.");
      }
      setSubmitted(true);
      toast.success("Application submitted successfully.");
    }} className="grid gap-6">
      {existing && <p role="status">You already applied. <Link className="underline" href={`/student/applications/${existing}`}>View your application</Link>.</p>}
      <input type="hidden" name="jobId" value={job.id} />
      <input type="hidden" name="documentId" value={selectedDocumentId} />
      <section className="border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4"><span className="grid size-10 shrink-0 place-items-center bg-foreground font-extrabold text-primary-foreground">1</span><div><h2 className="text-2xl text-foreground">Your statement</h2><p className="mt-1 text-sm text-muted-foreground">Explain why this opportunity is a good fit for you.</p></div></div>
        <div className="mt-6"><Label htmlFor="cover-letter">Cover letter</Label><Textarea id="cover-letter" name="coverLetter" required minLength={80} maxLength={10000} rows={8} className="mt-2" placeholder={`Tell ${job.department} about your interest, relevant skills, and availability…`} /><p className="mt-2 text-xs text-muted-foreground">Minimum 80 characters. Keep it focused and specific.</p></div>
      </section>
      <section className="border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4"><span className="grid size-10 shrink-0 place-items-center bg-foreground font-extrabold text-primary-foreground">2</span><div><h2 className="text-2xl text-foreground">Supporting document</h2><p className="mt-1 text-sm text-muted-foreground">Select the CV you want the employer to review.</p></div></div>
        {documents.length > 0 ? (
          <RadioGroup value={selectedDocumentId} onValueChange={(value) => setSelectedDocumentId(value ?? "")} className="mt-6 gap-3" aria-label="Choose a supporting document">
            {documents.map((document) => {
              const selected = selectedDocumentId === document.id;
              return (
                <Label key={document.id} htmlFor={`application-document-${document.id}`} className={`flex cursor-pointer items-start gap-3 border-2 p-4 transition ${selected ? "border-foreground bg-canary" : "border-border bg-card hover:border-foreground hover:bg-muted"}`}>
                  <RadioGroupItem id={`application-document-${document.id}`} value={document.id} className="mt-0.5" />
                  <FileText className="mt-0.5 size-5 shrink-0 text-foreground" />
                  <span className="min-w-0 flex-1"><span className="block break-all text-sm font-semibold text-foreground">{document.originalName}</span><span className="mt-1 block text-xs text-foreground">{Math.max(1, Math.round(document.size / 1024))} KB · Uploaded {document.createdAt}</span></span>
                  {selected && <CheckCircle2 className="size-5 shrink-0 text-foreground" />}
                </Label>
              );
            })}
          </RadioGroup>
        ) : <div className="mt-6 border border-foreground bg-canary p-4 text-sm font-semibold text-foreground">Upload a CV before submitting this application.</div>}
        {documents.length > 0 && !selectedDocumentId && <p role="status" className="mt-3 text-sm font-semibold text-foreground">Choose one document above to continue.</p>}
        <details className="mt-4" open={!documents.length}><summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-foreground underline underline-offset-4">{documents.length ? "Upload a different document" : "Upload CV"}</summary><div className="mt-4"><DocumentUploader /></div></details>
      </section>
      <section className="border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4"><span className="grid size-10 shrink-0 place-items-center bg-foreground font-extrabold text-primary-foreground">3</span><div><h2 className="text-2xl text-foreground">Review and confirm</h2><p className="mt-1 text-sm text-muted-foreground">Confirm that the information supplied is accurate.</p></div></div>
        <Label className="mt-6 flex cursor-pointer items-start gap-3 bg-muted p-4 leading-6"><Checkbox required className="mt-1" /><span className="text-sm font-normal text-muted-foreground">I confirm that this application is accurate and I authorize the relevant APU employer and administrators to review the submitted information and documents.</span></Label>
        <Button type="submit" disabled={submitting || !selectedDocumentId} size="lg" className="mt-6 h-11 w-full"><Send className="size-4" /> {submitting ? "Submitting…" : "Submit application securely"}</Button>
      </section>
    </form>
  );
}
