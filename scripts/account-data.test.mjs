import assert from "node:assert/strict";
import { test } from "node:test";

const {
  ACTIVE_STATUSES,
  DELETED_STUDENT,
  anonymisedApplicationFields,
  chunk,
  exportProfile,
  exportStatusEntry,
  exportVacancy,
} = await import("../src/lib/account-data.ts");

test("exportProfile drops private and storage-path fields", () => {
  assert.deepEqual(
    exportProfile({ fullName: "A", avatarStoragePath: "x", canManageAdmins: true, cvStoragePath: "y" }),
    { fullName: "A" },
  );
});

test("exportStatusEntry keeps only student-visible fields", () => {
  assert.deepEqual(
    exportStatusEntry({ previousStatus: null, newStatus: "submitted", studentMessage: "m", internalNote: "secret", changedBy: "u1", changedAt: 1 }),
    { previousStatus: null, newStatus: "submitted", studentMessage: "m", changedAt: 1 },
  );
});

test("exportVacancy adds applicationCount", () => {
  assert.deepEqual(exportVacancy({ title: "T", status: "published" }, 3), { title: "T", status: "published", applicationCount: 3 });
});

test("anonymisedApplicationFields clears personal data", () => {
  const f = anonymisedApplicationFields();
  assert.equal(f.studentName, DELETED_STUDENT);
  assert.equal(f.studentDeleted, true);
  for (const k of ["studentEmail", "studentPhone", "studentNumber", "programme", "coverLetter", "documentId"]) assert.equal(f[k], "");
});

test("ACTIVE_STATUSES", () => {
  assert.deepEqual([...ACTIVE_STATUSES], ["submitted", "under_review", "shortlisted", "interview", "offered"]);
});

test("chunk splits into batches", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
});
