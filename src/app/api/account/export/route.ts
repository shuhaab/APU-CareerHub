import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { requireRole, type SessionUser } from "@/lib/auth/server";
import { freshIdentity } from "@/lib/auth/fresh";
import { exportDocument, exportProfile, exportStatusEntry, exportVacancy } from "@/lib/account-data";
import { getAdminDb } from "@/lib/firebase/admin";
import { readJson, sameOrigin, validId } from "@/lib/http/input";
import { enforceRateLimit, RateLimitError } from "@/lib/http/rate-limit";

const noStore = { "Cache-Control": "private, no-store" };
const APPLICATION_FIELDS = ["jobId", "jobTitle", "department", "studentName", "studentNumber", "programme", "studentEmail", "studentPhone", "coverLetter", "documentId", "submittedAt", "currentStatus", "matchScore"];
const pick = (src: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]));
// Firestore Timestamps become ISO strings; `this[key]` is the value before its own toJSON ran.
const serialise = (data: unknown) => JSON.stringify(data, function (key, value) {
  const raw = (this as Record<string, unknown>)[key] as { toDate?: () => Date };
  return typeof raw?.toDate === "function" ? raw.toDate().toISOString() : value;
}, 2);

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin denied." }, { status: 403 });
  let actor: SessionUser;
  try {
    actor = await requireRole(["student", "employer", "admin"]);
  } catch {
    return NextResponse.json({ error: "Authentication is required." }, { status: 401, headers: noStore });
  }
  let body: Record<string, unknown>;
  try {
    body = await readJson(request, 16384, ["reauthToken", "userId"]);
  } catch (error) {
    return NextResponse.json({ error: "A valid request is required." }, { status: error instanceof RangeError ? 413 : 400, headers: noStore });
  }
  try {
    await enforceRateLimit("account-export", actor.uid, 5);
    let identity;
    try {
      identity = await freshIdentity(body.reauthToken, actor);
    } catch {
      identity = null;
    }
    if (!identity) return NextResponse.json({ error: "Please sign in again to confirm it is you." }, { status: 401, headers: noStore });

    const db = getAdminDb();
    let uid = actor.uid;
    if (body.userId !== undefined) {
      if (actor.role !== "admin" || !validId(body.userId)) return NextResponse.json({ error: "This account cannot be exported." }, { status: 403, headers: noStore });
      uid = body.userId;
    }
    const profileSnapshot = await db.collection("users").doc(uid).get();
    if (!profileSnapshot.exists) return NextResponse.json({ error: "User not found." }, { status: 404, headers: noStore });
    const profile = profileSnapshot.data()!;
    if (profile.role === "admin") return NextResponse.json({ error: "This account cannot be exported." }, { status: 403, headers: noStore });

    const exportedAt = new Date().toISOString();
    let data: Record<string, unknown>;
    if (profile.role === "employer") {
      const [jobs, applications] = await Promise.all([
        db.collection("jobs").where("employerId", "==", uid).get(),
        db.collection("applications").where("employerId", "==", uid).select("jobId").get(),
      ]);
      data = {
        exportedAt, profile: exportProfile(profile),
        vacancies: jobs.docs.map((job) => exportVacancy({ id: job.id, ...job.data() }, applications.docs.filter((a) => a.get("jobId") === job.id).length)),
      };
    } else {
      const [documents, applications] = await Promise.all([
        db.collection("users").doc(uid).collection("documents").get(),
        db.collection("applications").where("studentId", "==", uid).get(),
      ]);
      data = {
        exportedAt, profile: exportProfile(profile),
        documents: documents.docs.map((d) => exportDocument({ id: d.id, ...d.data() })),
        applications: await Promise.all(applications.docs.map(async (application) => {
          const [history, messages] = await Promise.all([
            application.ref.collection("statusHistory").orderBy("changedAt", "asc").get(),
            application.ref.collection("messages").orderBy("createdAt", "asc").get(),
          ]);
          return {
            id: application.id, ...pick(application.data(), APPLICATION_FIELDS),
            statusHistory: history.docs.map((h) => exportStatusEntry(h.data())),
            messages: messages.docs.map((m) => ({ fromMe: m.get("senderId") === uid, text: m.get("text"), createdAt: m.get("createdAt") })),
          };
        })),
      };
    }
    await db.collection("auditLogs").add({
      actorId: actor.uid, action: "user.data_exported", entityType: "user", entityId: uid,
      metadata: { requestId: crypto.randomUUID() }, createdAt: FieldValue.serverTimestamp(),
    });
    return new Response(serialise(data), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="careerhub-data-${exportedAt.slice(0, 10)}.json"`,
        ...noStore, "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429, headers: { ...noStore, "Retry-After": "60" } });
    return NextResponse.json({ error: "The data could not be exported." }, { status: 500, headers: noStore });
  }
}
