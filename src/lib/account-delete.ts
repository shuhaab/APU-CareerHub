import "server-only";
import { FieldValue, type DocumentReference, type WriteBatch } from "firebase-admin/firestore";
import { ACTIVE_STATUSES, DELETED_EMPLOYER, EMPLOYER_CLOSED_NOTE, MESSAGE_REMOVED, anonymisedApplicationFields, chunk } from "@/lib/account-data";
import { getAdminAuth, getAdminDb, getAdminStorage } from "@/lib/firebase/admin";

type Write = (batch: WriteBatch) => void;
const missing = (error: unknown) => (error as { code?: string })?.code === "auth/user-not-found";

// Every step skips work already done, so a failed deletion can be run again from the start.
// Each queued write is exactly one Firestore operation, so chunking by 500 respects the batch limit.
export async function deleteAccount(uid: string, actorId: string): Promise<void> {
  const db = getAdminDb();
  const auth = getAdminAuth();
  const userRef = db.collection("users").doc(uid);
  const commit = async (writes: Write[]) => {
    for (const part of chunk(writes, 500)) {
      const batch = db.batch();
      part.forEach((write) => write(batch));
      await batch.commit();
    }
  };
  const remove = (refs: DocumentReference[]): Write[] => refs.map((ref) => (batch) => batch.delete(ref));

  const profile = await userRef.get();
  let role: unknown = profile.get("role");
  if (!profile.exists) {
    try {
      role = (await auth.getUser(uid)).customClaims?.role;
    } catch (error) {
      if (missing(error)) return; // Already fully deleted.
      throw error;
    }
  }
  if (role === "admin") throw new Error("Administrator accounts cannot be deleted.");
  const orphan = !profile.exists && !role; // No profile and no role claim: clean up as both kinds.

  // 1. Lock the account first, so nobody can sign in or act while the rest runs.
  if (profile.exists) {
    await userRef.update({ accountActive: false, accountStatusRequested: FieldValue.delete(), ...(profile.get("deletionStartedAt") ? {} : { deletionStartedAt: FieldValue.serverTimestamp() }) });
  }
  try {
    await auth.updateUser(uid, { disabled: true });
    await auth.revokeRefreshTokens(uid);
  } catch (error) {
    if (!missing(error)) throw error;
  }

  // 2. Student: anonymise applications and remove their own messages.
  if (role === "student" || orphan) {
    const writes: Write[] = [];
    for (const application of (await db.collection("applications").where("studentId", "==", uid).get()).docs) {
      if (!application.get("studentDeleted")) writes.push((batch) => batch.update(application.ref, anonymisedApplicationFields()));
      for (const message of (await application.ref.collection("messages").where("senderId", "==", uid).get()).docs) {
        if (message.get("text") !== MESSAGE_REMOVED) writes.push((batch) => batch.update(message.ref, { text: MESSAGE_REMOVED }));
      }
    }
    await commit(writes);
  }

  // 3. Employer: close vacancies, end live applications and remove their own messages.
  if (role === "employer" || orphan) {
    const writes: Write[] = [];
    for (const job of (await db.collection("jobs").where("employerId", "==", uid).get()).docs) {
      const ended = job.get("status") === "closed" || job.get("status") === "archived";
      writes.push((batch) => batch.update(job.ref, { employerName: DELETED_EMPLOYER, ...(ended ? {} : { status: "closed", closedAt: FieldValue.serverTimestamp() }) }));
    }
    for (const application of (await db.collection("applications").where("employerId", "==", uid).get()).docs) {
      for (const message of (await application.ref.collection("messages").where("senderId", "==", uid).get()).docs) {
        if (message.get("text") !== MESSAGE_REMOVED) writes.push((batch) => batch.update(message.ref, { text: MESSAGE_REMOVED }));
      }
      if (!ACTIVE_STATUSES.includes(application.get("currentStatus"))) continue;
      // History first, with a fixed id: a batch split or retry can then only repeat it, never lose it.
      writes.push((batch) => batch.set(application.ref.collection("statusHistory").doc(`employer-closed-${uid}`), {
        previousStatus: application.get("currentStatus"), newStatus: "withdrawn", changedBy: actorId,
        studentMessage: EMPLOYER_CLOSED_NOTE, internalNote: null, changedAt: FieldValue.serverTimestamp(),
      }));
      writes.push((batch) => batch.update(application.ref, { currentStatus: "withdrawn", updatedAt: FieldValue.serverTimestamp() }));
    }
    await commit(writes);
  }

  // 4. Stored files. A failure stops the deletion here; the account stays locked and a retry repeats this step.
  for (const prefix of [`application-documents/${uid}/`, `profile-pictures/${uid}/`]) {
    await getAdminStorage().bucket().deleteFiles({ prefix });
  }

  // 5. Document records.
  await commit(remove((await userRef.collection("documents").get()).docs.map((doc) => doc.ref)));

  // 6. One audit entry per person: a fixed id makes a repeat run a no-op.
  try {
    await db.collection("auditLogs").doc(`user-deleted-${uid}`).create({
      actorId, action: "user.deleted", entityType: "user", entityId: uid, createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    if ((error as { code?: number })?.code !== 6) throw error; // 6 = ALREADY_EXISTS
  }

  // 7. Last: the sign-in record, then the profile.
  try {
    await auth.deleteUser(uid);
  } catch (error) {
    if (!missing(error)) throw error;
  }
  await userRef.delete();
}
