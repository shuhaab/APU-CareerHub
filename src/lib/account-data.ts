import type { ApplicationStatus } from "@/types";

export const ACTIVE_STATUSES: readonly ApplicationStatus[] = ["submitted", "under_review", "shortlisted", "interview", "offered"];
export const DELETED_STUDENT = "Deleted user";
export const DELETED_EMPLOYER = "Deleted employer";
export const MESSAGE_REMOVED = "Message removed";
export const EMPLOYER_CLOSED_NOTE = "The employer closed their CareerHub account, so this application has ended.";

type Rec = Record<string, unknown>;

const PRIVATE_PROFILE_KEYS = ["avatarStoragePath", "accountStatusRequested", "canManageAdmins", "mustChangePassword", "deletionStartedAt"];

export const pick = (src: Rec, keys: string[]): Rec => Object.fromEntries(keys.map((k) => [k, src[k]]));

export function exportProfile(profile: Rec): Rec {
  return Object.fromEntries(
    Object.entries(profile).filter(([k]) => !PRIVATE_PROFILE_KEYS.includes(k) && !k.endsWith("StoragePath")),
  );
}

export const exportDocument = (doc: Rec): Rec => pick(doc, ["id", "originalName", "mimeType", "size", "createdAt"]);

export const exportStatusEntry = (entry: Rec): Rec => pick(entry, ["previousStatus", "newStatus", "studentMessage", "changedAt"]);

export const exportVacancy = (job: Rec, applicationCount: number): Rec => ({ ...job, applicationCount });

export const anonymisedApplicationFields = (): Rec => ({
  studentName: DELETED_STUDENT,
  studentEmail: "",
  studentPhone: "",
  studentNumber: "",
  programme: "",
  coverLetter: "",
  documentId: "",
  studentDeleted: true,
});

export function chunk<T>(items: T[], size = 500): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
