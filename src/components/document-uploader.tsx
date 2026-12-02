"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DocumentUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function selectFile(file?: File) {
    if (!file) return;
    setError("");
    const allowed = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.type)) return setError("Upload a PDF or DOCX file.");
    if (file.size > 5 * 1024 * 1024) return setError("The file must be smaller than 5 MB.");
    setSelected(file);
  }

  async function uploadFile() {
    if (!selected) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", selected);
      form.set("applicationId", "profile");
      const response = await fetch("/api/documents/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      toast.success("Document uploaded securely.");
      setSelected(null);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The document could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input ref={inputRef} type="file" className="sr-only" tabIndex={-1} aria-hidden="true" accept=".pdf,.docx" onChange={(event) => selectFile(event.target.files?.[0])} />
      {!selected ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files?.[0]); }}
          className="flex w-full flex-col items-center border-2 border-dashed border-foreground bg-card px-6 py-12 text-center transition hover:bg-muted"
        >
          <UploadCloud className="size-8" aria-hidden="true" />
          <span className="mt-4 font-semibold text-foreground">Drop a document here, or browse</span>
          <span className="mt-2 text-xs text-muted-foreground">PDF or DOCX · Maximum 5 MB</span>
        </button>
      ) : (
        <div className="flex items-center gap-4 border border-border bg-card p-4">
          <FileText className="size-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground">{selected.name}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="size-3.5" /> Ready to upload · {(selected.size / 1024 / 1024).toFixed(2)} MB</p></div>
          <Button type="button" size="icon" variant="ghost" onClick={() => setSelected(null)} aria-label="Remove selected document"><Trash2 className="size-4" /></Button>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {selected && <Button type="button" disabled={uploading} className="mt-4" onClick={uploadFile}><UploadCloud className="size-4" /> {uploading ? "Uploading…" : "Upload securely"}</Button>}
    </div>
  );
}
