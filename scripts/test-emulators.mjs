import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { generateKeyPairSync } from "node:crypto";
import { cert, initializeApp as adminApp } from "firebase-admin/app";
import { getAuth as adminAuth } from "firebase-admin/auth";
import { getFirestore as adminDb, Timestamp } from "firebase-admin/firestore";
import { getStorage as adminStorage } from "firebase-admin/storage";
import { initializeApp, deleteApp } from "firebase/app";
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, doc, getDocFromServer, setDoc, getDocsFromServer, collection, terminate } from "firebase/firestore";
import { connectStorageEmulator, getStorage, getMetadata, listAll, ref, uploadBytes } from "firebase/storage";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { assertEmulatorEnvironment, demoProject } from "../src/lib/firebase/emulator.ts";

const origin = "http://127.0.0.1:3137";
const screenshotDir = process.env.SCREENSHOT_DIR;
const env = {
  ...process.env,
  APP_ORIGIN: origin,
  FIREBASE_PROJECT_ID: demoProject,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: demoProject,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: `${demoProject}.appspot.com`,
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:careerhub",
  NEXT_PUBLIC_FIREBASE_EMULATOR: "1",
  NEXT_PUBLIC_SUPPORT_EMAIL: "support@example.test",
  NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST: process.env.FIREBASE_AUTH_EMULATOR_HOST,
};
assertEmulatorEnvironment(env);
assert.equal(process.env.GCLOUD_PROJECT, demoProject);
const app = adminApp({
  projectId: demoProject, storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  credential: cert({
    projectId: demoProject, clientEmail: "emulator@demo-careerhub.iam.gserviceaccount.com",
    privateKey: generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } }).privateKey,
  }),
});
const auth = adminAuth(app);
const db = adminDb(app);
const bucket = adminStorage(app).bucket();
const password = "CareerHub-Test!123";
const client = {
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: demoProject,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
};
const endpoint = (key) => {
  const [host, port] = env[key].split(":");
  return [host, Number(port)];
};
const fixtures = [
  ["student", "student", "student", true, true],
  ["outside", "student", "student", true, true],
  ["employer", "employer", "employer", true, true],
  ["otheremployer", "employer", "employer", true, true],
  ["pending", "employer", "pending_employer", true, false],
  ["admin", "admin", "admin", true, true],
  ["disabled", "student", "student", false, true],
  ["unverified", "student", "student", true, true, false],
];
// Student access requires an education address on every request.
const fixtureEmail = (uid) => `${uid}@example.${fixtures.find(([id]) => id === uid)[1] === "student" ? "edu" : "test"}`;
for (const [uid, role, claim, accountActive, approved, emailVerified = true] of fixtures) {
  const email = fixtureEmail(uid);
  await auth.createUser({ uid, email, password, emailVerified });
  await auth.setCustomUserClaims(uid, { role: claim });
  await db.collection("users").doc(uid).set({ role, accountActive, approved, email, ...(uid === "pending" ? { requestedRole: "employer" } : {}), fullName: `Test ${uid}`, createdAt: Timestamp.now() });
}

const filePath = "application-documents/student/profile/selected.pdf";
const extraPath = "application-documents/student/profile/unused.pdf";
const pdf = await PDFDocument.create();
pdf.addPage();
const bytes = Buffer.from(await pdf.save());
for (const [id, storagePath] of [["selected", filePath], ["unused", extraPath]]) {
  await bucket.file(storagePath).save(bytes, { resumable: false, contentType: "application/pdf" });
  await db.doc(`users/student/documents/${id}`).set({ ownerId: "student", originalName: `${id}.pdf`, storagePath, mimeType: "application/pdf", createdAt: Timestamp.now() });
}
for (const [id, title, offset, status] of [
  ["open", "Emulator Lab Assistant", 86_400_000, "published"],
  ["expired", "Confidential expired vacancy", -60_000, "published"],
  ["closed", "Confidential closed vacancy", 86_400_000, "closed"],
  ["pending", "Emulator Pending Vacancy", 86_400_000, "pending_approval"],
  ["expiredpending", "Emulator Expired Pending Vacancy", -60_000, "pending_approval"],
  ["race", "Emulator File Race Vacancy", 86_400_000, "published"],
]) {
  await db.doc(`jobs/${id}`).set({
    status, title, employerId: "employer", department: "Test Department", applicationDeadline: Timestamp.fromMillis(Date.now() + offset),
    description: "Synthetic vacancy for integration tests.", applicants: 0, createdAt: Timestamp.now(),
  });
}

const session = {};
const tokens = {};
for (const uid of [null, ...fixtures.map(([uid]) => uid)]) {
  const sdk = initializeApp(client, uid ?? "guest");
  const sdkAuth = getAuth(sdk);
  connectAuthEmulator(sdkAuth, `http://${env.FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true });
  if (uid) tokens[uid] = await (await signInWithEmailAndPassword(sdkAuth, fixtureEmail(uid), password)).user.getIdToken();
  const firestore = getFirestore(sdk);
  connectFirestoreEmulator(firestore, ...endpoint("FIRESTORE_EMULATOR_HOST"));
  const storage = getStorage(sdk);
  connectStorageEmulator(storage, ...endpoint("FIREBASE_STORAGE_EMULATOR_HOST"));
  const denied = (operation, code) => assert.rejects(operation, { code });
  await Promise.all([
    denied(getDocFromServer(doc(firestore, "jobs/open")), "permission-denied"),
    denied(getDocsFromServer(collection(firestore, "applications/open_student/messages")), "permission-denied"),
    denied(setDoc(doc(firestore, "jobs/open"), { applicants: 100 }), "permission-denied"),
    denied(getMetadata(ref(storage, filePath)), "storage/unauthorized"),
    denied(listAll(ref(storage, "application-documents")), "storage/unauthorized"),
    denied(uploadBytes(ref(storage, "unauthorized.txt"), new Uint8Array([1])), "storage/unauthorized"),
  ]);
  const response = await fetch(`http://${env.FIRESTORE_EMULATOR_HOST}/v1/projects/${demoProject}/databases/(default)/documents/jobs/open`, {
    headers: uid ? { Authorization: `Bearer ${tokens[uid]}` } : {},
  });
  assert.equal(response.status, 403);
  await terminate(firestore);
  await deleteApp(sdk);
}
console.log("Direct Firestore SDK/REST and Storage access denied for guests and all synthetic roles.");

const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--webpack", "--hostname", "127.0.0.1", "--port", "3137"], {
  env: { ...env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "inherit"],
});
const emails = [];
let partialLine = "";
next.stdout.setEncoding("utf8");
next.stdout.on("data", (chunk) => {
  process.stdout.write(chunk);
  const lines = (partialLine + chunk).split("\n");
  partialLine = lines.pop();
  emails.push(...lines.filter((line) => line.startsWith("[email]")));
});
// Emails go out after the response, so wait for the first match, then give a stray duplicate time to show up.
const emailsTo = async (to, subject) => {
  const find = () => emails.filter((line) => line.startsWith(`[email] to=${to} subject=${subject}`));
  for (let attempt = 0; attempt < 40 && !find().length; attempt++) await delay(250);
  await delay(1000);
  return find();
};
let browser;
try {
  for (let attempt = 0; ; attempt++) {
    try { await fetch(`${origin}/login`, { signal: AbortSignal.timeout(60_000) }); break; }
    catch (error) { if (attempt >= 40 || next.exitCode !== null) throw error; await delay(500); }
  }
  const redirectedTo = async (response, target) => {
    if (response.status === 307) assert.equal(response.headers.get("location"), target);
    else {
      assert.equal(response.status, 200);
      assert.ok((await response.text()).includes(`NEXT_REDIRECT;replace;${target};307`));
    }
  };
  const missingPage = async (response) => {
    if (response.status === 404) return;
    assert.equal(response.status, 200);
    assert.match(await response.text(), /NEXT_HTTP_ERROR_FALLBACK;404/);
  };
  const api = (path, options = {}) => fetch(origin + path, { redirect: "manual", ...options });
  const exchange = (idToken, requestOrigin = origin) => api("/api/session", {
    method: "POST", headers: { Origin: requestOrigin, "Content-Type": "application/json" }, body: JSON.stringify({ idToken }),
  });
  for (const [uid, state] of [["student", "student"], ["outside", "student"], ["employer", "employer"], ["otheremployer", "employer"], ["pending", "pending"], ["admin", "mfa"]]) {
    const response = await exchange(tokens[uid]);
    assert.equal(response.status, 200, uid);
    assert.equal((await response.json()).state, state, uid);
    session[uid] = response.headers.getSetCookie().find((value) => /^(apu_session|apu_onboarding)=\S{20}/.test(value)).split(";")[0];
  }
  assert.equal((await exchange(tokens.disabled)).status, 403);
  assert.equal((await exchange(tokens.unverified)).status, 403);
  assert.equal((await exchange(tokens.student, "https://elsewhere.example")).status, 403);
  assert.equal((await exchange({ invalid: true })).status, 400);
  for (const [uid, role] of [["pending", "employer"], ["admin", "admin"]]) {
    const response = await api(`/${role}`, { headers: { Cookie: session[uid] } });
    await redirectedTo(response, "/onboarding");
    assert.match(await (await api("/onboarding", { headers: { Cookie: session[uid] } })).text(), /approval pending|Administrator setup/i);
  }
  assert.equal((await api("/api/documents/download?ownerId=student&documentId=selected", { headers: { Cookie: session.admin } })).status, 401);
  const authBase = `http://${env.FIREBASE_AUTH_EMULATOR_HOST}`;
  const authPost = async (path, data) => {
    const response = await fetch(`${authBase}/identitytoolkit.googleapis.com/${path}?key=demo-key`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    assert.ok(response.ok, path);
    return response.json();
  };
  const sms = async (sessionInfo) => {
    const response = await fetch(`${authBase}/emulator/v1/projects/${demoProject}/verificationCodes`);
    const { verificationCodes } = await response.json();
    return { sessionInfo, code: verificationCodes.find((entry) => entry.sessionInfo === sessionInfo).code };
  };
  // The Auth emulator supports SMS MFA. Staging verifies the TOTP provider path.
  const enrollment = await authPost("v2/accounts/mfaEnrollment:start", {
    idToken: tokens.admin, phoneEnrollmentInfo: { phoneNumber: "+16505550100" },
  });
  const enrolled = await authPost("v2/accounts/mfaEnrollment:finalize", {
    idToken: tokens.admin, phoneVerificationInfo: await sms(enrollment.phoneSessionInfo.sessionInfo),
  });
  const enrollmentSession = await exchange(enrolled.idToken);
  assert.equal((await enrollmentSession.json()).state, "mfa");
  await delay(1100);
  const challenge = await authPost("v1/accounts:signInWithPassword", { email: "admin@example.test", password, returnSecureToken: true });
  const { mfaPendingCredential } = challenge;
  const factorChallenge = await authPost("v2/accounts/mfaSignIn:start", { mfaPendingCredential, mfaEnrollmentId: challenge.mfaInfo[0].mfaEnrollmentId, phoneSignInInfo: {} });
  const verified = await authPost("v2/accounts/mfaSignIn:finalize", { mfaPendingCredential, phoneVerificationInfo: await sms(factorChallenge.phoneResponseInfo.sessionInfo) });
  const adminSession = await exchange(verified.idToken);
  assert.equal(adminSession.status, 200);
  assert.equal((await adminSession.json()).state, "admin");
  const adminCookie = adminSession.headers.getSetCookie().find((value) => /^apu_session=\S{20}/.test(value));
  assert.match(adminCookie, /Max-Age=28800/i);
  session.admin = adminCookie.split(";")[0];

  const invalid = new FormData();
  invalid.set("file", new Blob(["not a PDF"], { type: "application/pdf" }), "fake.pdf");
  assert.equal((await api("/api/documents/upload", { method: "POST", headers: { Cookie: session.student, Origin: origin }, body: invalid })).status, 400);
  const valid = new FormData();
  valid.set("file", new Blob([bytes], { type: "application/pdf" }), "cv.pdf");
  assert.equal((await api("/api/documents/upload", { method: "POST", headers: { Cookie: session.student, Origin: origin }, body: valid })).status, 200);
  const registered = await authPost("v1/accounts:signUp", { email: "registration@example.edu", password, returnSecureToken: true });
  const registration = (role, idToken = registered.idToken) => api("/api/register-profile", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ idToken, fullName: "Synthetic registration", requestedRole: role, studentId: "TEST123", programme: "Test programme" }),
  });
  const nonEdu = await authPost("v1/accounts:signUp", { email: "registration@example.test", password, returnSecureToken: true });
  assert.equal((await registration("student", nonEdu.idToken)).status, 403);
  assert.equal((await db.doc(`users/${nonEdu.localId}`).get()).exists, false);
  assert.equal((await registration("admin")).status, 400);
  assert.equal((await registration("student")).status, 200);
  await auth.setCustomUserClaims(registered.localId, null); // Simulate the profile having persisted without the claim.
  assert.equal((await registration("student")).status, 200);
  assert.equal((await auth.getUser(registered.localId)).customClaims.role, "student");
  const registrationEvents = await db.collection("auditLogs").where("entityId", "==", registered.localId).get();
  assert.equal(registrationEvents.docs.filter((doc) => doc.get("action") === "user.registered").length, 1);
  console.log("Session exchange, restricted onboarding, foreign-origin denial, and file-content checks passed.");

  browser = await chromium.launch({ headless: true });
  const context = async (uid, viewport = { width: 1280, height: 900 }) => {
    const result = await browser.newContext({ viewport });
    if (uid) {
      const [name, ...parts] = session[uid].split("=");
      await result.addCookies([{ name, value: parts.join("="), url: origin, httpOnly: true }]);
    }
    return result;
  };
  const student = await context("student", { width: 390, height: 844 });
  const student2 = await context("student");
  const employer = await context("employer");
  const outsider = await context("outside");
  const guest = await context();
  const login = await guest.newPage();
  await login.goto(origin + "/login");
  await login.getByLabel("Email address").fill("outside@example.edu");
  await login.getByLabel("Password", { exact: true }).fill(password);
  await login.getByRole("button", { name: "Sign in securely" }).click();
  await login.waitForURL("**/student");
  await login.getByRole("button", { name: "Refresh dashboard" }).click();
  await login.getByRole("button", { name: "Refresh dashboard" }).waitFor();
  const adminLoginContext = await context();
  const adminLogin = await adminLoginContext.newPage();
  await adminLogin.goto(origin + "/login");
  await adminLogin.getByLabel("Email address").fill("admin@example.test");
  await adminLogin.getByLabel("Password", { exact: true }).fill(password);
  const smsChallenge = adminLogin.waitForResponse((response) => response.url().includes("/accounts/mfaSignIn:start"));
  await adminLogin.getByRole("button", { name: "Sign in securely" }).click();
  const { phoneResponseInfo } = await (await smsChallenge).json();
  await adminLogin.getByLabel("Local SMS code").fill((await sms(phoneResponseInfo.sessionInfo)).code);
  await adminLogin.getByRole("button", { name: "Verify and sign in" }).click();
  await adminLogin.waitForURL("**/admin");
  await adminLoginContext.close();
  const admin = await context("admin");
  const employerHome = await employer.newPage();
  const adminHome = await admin.newPage();
  for (const [page, role] of [[employerHome, "employer"], [adminHome, "admin"]]) {
    await page.goto(origin + "/" + role);
    await page.getByRole("button", { name: "Refresh dashboard" }).click();
    await page.getByRole("button", { name: "Refresh dashboard" }).waitFor();
  }
  console.log("All three dashboards rendered and refreshed. Admin access required a fresh second-factor sign-in.");
  await adminHome.goto(origin + "/admin/users");
  await auth.setCustomUserClaims("pending", { role: "employer" }); // Simulate an interrupted approval after its Auth write.
  assert.equal((await db.doc("users/pending").get()).get("approved"), false);
  await adminHome.getByRole("button", { name: "Approve employer" }).first().click();
  await adminHome.getByText("Employer access approved successfully.").waitFor();
  assert.equal((await db.doc("users/pending").get()).get("approved"), true);
  assert.equal((await db.collection("auditLogs").where("action", "==", "employer.approved").get()).size, 1);
  assert.equal((await emailsTo(fixtureEmail("pending"), "Your CareerHub employer account is approved")).length, 1);
  await redirectedTo(await api("/employer", { headers: { Cookie: session.pending } }), "/login");

  await adminHome.goto(origin + "/admin/vacancies");
  await adminHome.getByRole("button", { name: "Approve Emulator Expired Pending Vacancy" }).click();
  await adminHome.getByText(/The deadline has passed/).waitFor();
  assert.equal((await db.doc("jobs/expiredpending").get()).get("status"), "pending_approval");
  const moderation2 = await admin.newPage();
  await moderation2.goto(origin + "/admin/vacancies");
  moderation2.on("dialog", (dialog) => dialog.accept("Synthetic rejection reason"));
  await Promise.all([
    adminHome.getByRole("button", { name: "Approve Emulator Pending Vacancy" }).click(),
    moderation2.getByRole("button", { name: "Reject Emulator Pending Vacancy" }).click(),
  ]);
  await Promise.all([adminHome, moderation2].map((page) => page.getByText(/is now published|has been rejected|Pending vacancy not found/).first().waitFor()));
  const decisions = await db.collection("auditLogs").where("entityId", "==", "pending").get();
  assert.equal(decisions.docs.filter((doc) => /^vacancy\./.test(doc.get("action"))).length, 1);
  const published = await emailsTo(fixtureEmail("employer"), "Emulator Pending Vacancy is now published");
  const rejected = await emailsTo(fixtureEmail("employer"), "Emulator Pending Vacancy needs changes");
  assert.equal(published.length + rejected.length, 1);
  console.log("Interrupted employer approval recovered and competing moderation actions wrote one decision.");


  const vacancies = await api("/jobs");
  const listing = await vacancies.text();
  assert.match(listing, /Emulator Lab Assistant/);
  assert.doesNotMatch(listing, /Confidential expired vacancy|Confidential closed vacancy/);
  await missingPage(await api("/jobs/expired"));
  await missingPage(await api("/jobs/closed/apply", { headers: { Cookie: session.student } }));
  // page.goto resolves on load, which can precede hydration; React drops clicks made before then. Repeat until the choice registers.
  const chooseDocument = async (page, file) => {
    const chosen = page.getByRole("radio", { checked: true });
    for (let attempt = 0; attempt < 20 && !(await chosen.count()); attempt++) {
      await page.getByText(`${file}.pdf`, { exact: true }).click();
      await chosen.waitFor({ timeout: 500 }).catch(() => {});
    }
    assert.equal(await chosen.count(), 1);
  };
  const apply = async (ctx, vacancy = "open", file = "selected") => {
    const page = await ctx.newPage();
    await page.goto(origin + `/jobs/${vacancy}/apply`);
    await page.getByLabel("Cover letter").fill("This is a synthetic cover letter for testing concurrent submissions. It contains no personal data.");
    await chooseDocument(page, file);
    await page.getByRole("checkbox").check();
    return page;
  };
  const early = await student2.newPage();
  let releaseScripts;
  const scriptsHeld = new Promise((resolve) => { releaseScripts = resolve; });
  await early.route(/\/_next\/static\/.+\.js(?:\?|$)/, async (route) => { await scriptsHeld; await route.continue(); });
  await early.goto(origin + "/jobs/open/apply", { waitUntil: "domcontentloaded" });
  await early.getByText("selected.pdf", { exact: true }).click(); // Lands before any client script has run.
  releaseScripts();
  await chooseDocument(early, "selected");
  await early.getByRole("button", { name: /Submit application securely/ }).click({ trial: true });
  await early.close();
  console.log("A document click made before hydration did not leave the application form stuck.");
  const pages = await Promise.all([apply(student), apply(student2)]);
  await Promise.all(pages.map((page) => page.getByRole("button", { name: /Submit application securely/ }).click()));
  await Promise.all(pages.map((page) => page.getByText(/Application submitted$|You already applied/).first().waitFor()));
  const application = db.doc("applications/open_student");
  assert.equal((await application.get()).get("documentId"), "selected");
  assert.equal((await application.collection("statusHistory").get()).size, 1);
  assert.equal((await db.collection("auditLogs").where("action", "==", "application.submitted").get()).size, 1);
  assert.equal((await db.doc("jobs/open").get()).get("applicants"), 1);
  assert.equal((await emailsTo(fixtureEmail("employer"), "New application for Emulator Lab Assistant")).length, 1);
  assert.equal((await student.request.delete(origin + "/api/documents/selected", { headers: { Origin: origin } })).status(), 409);
  const download = origin + "/api/documents/download?ownerId=student&documentId=selected&applicationId=open_student";
  assert.equal((await employer.request.get(download)).status(), 200);
  assert.equal((await employer.request.get(download.replace("selected", "unused"))).status(), 404);
  assert.equal((await outsider.request.get(download)).status(), 404);
  console.log("Concurrent duplicate submissions produced one application, history entry, audit entry, and count increment. Selected files were retained.");
  const race = await apply(student2, "race", "unused");
  const [, deleteResult] = await Promise.all([
    race.getByRole("button", { name: /Submit application securely/ }).click(),
    student.request.delete(origin + "/api/documents/unused", { headers: { Origin: origin } }),
  ]);
  await race.getByText(/Application submitted$|selected document is no longer available/).first().waitFor();
  const applied = (await db.doc("applications/race_student").get()).exists;
  assert.equal(deleteResult.status(), applied ? 409 : 200);
  assert.equal((await bucket.file(extraPath).exists())[0], applied);


  const threadStudent = await student.newPage();
  const threadEmployer = await employer.newPage();
  const studentUrl = origin + "/student/applications/open_student";
  const employerUrl = origin + "/employer/applications/open_student";
  await Promise.all([threadStudent.goto(studentUrl), threadEmployer.goto(employerUrl)]);
  await missingPage(await api("/student/applications/open_student", { headers: { Cookie: session.outside } }));
  await threadStudent.getByRole("textbox", { name: "Message", exact: true }).fill("Synthetic question from the student");
  const originalRequest = threadStudent.waitForRequest((req) => req.method() === "POST" && !!req.headers()["next-action"]);
  await threadStudent.getByRole("button", { name: "Send message" }).click();
  const sent = await originalRequest;
  await threadStudent.getByText("Synthetic question from the student", { exact: true }).waitFor();
  const requestHeaders = sent.headers();
  const replay = await student.request.post(sent.url(), {
    data: sent.postDataBuffer(),
    headers: { origin, "content-type": requestHeaders["content-type"], "next-action": requestHeaders["next-action"] },
  });
  assert.equal(replay.status(), 200);
  assert.equal((await application.collection("messages").get()).size, 1);
  await threadEmployer.getByRole("button", { name: "Refresh messages" }).click();
  await threadEmployer.getByText("Synthetic question from the student", { exact: true }).waitFor();
  await threadEmployer.getByRole("textbox", { name: "Message", exact: true }).fill("Synthetic reply from the employer");
  await threadEmployer.getByRole("button", { name: "Send message" }).click();
  await threadEmployer.getByText("Synthetic reply from the employer", { exact: true }).waitFor();
  await threadStudent.getByRole("button", { name: "Refresh messages" }).click();
  await threadStudent.getByText("Synthetic reply from the employer", { exact: true }).waitFor();
  assert.equal((await application.collection("messages").get()).size, 2);
  const foreignReplay = await outsider.request.post(sent.url(), {
    data: sent.postDataBuffer(),
    headers: { origin, "content-type": requestHeaders["content-type"], "next-action": requestHeaders["next-action"] },
  });
  assert.match(await foreignReplay.text(), /Application not found/);
  assert.equal((await application.collection("messages").get()).size, 2);

  console.log("Private conversation worked in both directions; replay produced no duplicate.");
  const reviewer2 = await employer.newPage();
  await reviewer2.goto(employerUrl);
  async function chooseStatus(page) {
    await page.getByText("Choose the next status").click();
    await page.getByRole("option", { name: "Under review", exact: true }).click();
  }
  await chooseStatus(threadEmployer);
  await chooseStatus(reviewer2);
  await threadEmployer.getByLabel("Message to student").fill("Synthetic public review update");
  await threadEmployer.getByLabel("Private review note").fill("Synthetic confidential review note");
  await reviewer2.getByLabel("Private review note").fill("Synthetic stale draft");
  await threadEmployer.getByRole("button", { name: "Save decision" }).click();
  await threadEmployer.getByText("The application status was updated successfully.").waitFor();
  await reviewer2.getByRole("button", { name: "Save decision" }).click();
  await reviewer2.getByText(/This application changed/).waitFor();
  assert.equal(await reviewer2.getByLabel("Private review note").inputValue(), "Synthetic stale draft");
  assert.equal((await application.collection("statusHistory").get()).size, 2);
  assert.equal((await emailsTo(fixtureEmail("student"), "Your application for Emulator Lab Assistant: Under review")).length, 1);
  const studentPayload = await (await api("/student/applications/open_student", { headers: { Cookie: session.student } })).text();
  assert.match(studentPayload, /Synthetic public review update/);
  assert.doesNotMatch(studentPayload, /Synthetic confidential review note|Synthetic stale draft|internalNote/);
  await threadEmployer.getByText("Synthetic confidential review note", { exact: true }).waitFor();
  await employerHome.goto(origin + "/employer/applications?q=Test+student&vacancy=open&status=under_review");
  assert.equal(await employerHome.getByRole("row").count(), 2);
  assert.match(await employerHome.getByRole("row").last().innerText(), /Test student.*Emulator Lab Assistant/s);
  await employerHome.goto(origin + "/employer/applications?q=unmatched");
  await employerHome.getByText("No applications match these filters.").waitFor();

  const refresh = threadStudent.getByRole("button", { name: "Refresh messages" });
  await refresh.focus();
  await threadStudent.keyboard.press("Tab");
  assert.ok(await threadStudent.evaluate(() => document.activeElement !== document.body));
  for (const page of [threadStudent, threadEmployer]) {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  console.log("Stale reviews preserved drafts, student responses omitted notes, and applicant filters worked.");

  const freshToken = async (email) => (await authPost("v1/accounts:signInWithPassword", { email, password, returnSecureToken: true })).idToken;
  const exportData = (uid, reauthToken, extra = {}) => api("/api/account/export", {
    method: "POST", headers: { Cookie: session[uid], Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ reauthToken, ...extra }),
  });
  const studentExport = await exportData("student", await freshToken(fixtureEmail("student")));
  assert.equal(studentExport.status, 200);
  assert.match(studentExport.headers.get("content-disposition"), /^attachment; filename="careerhub-data-\d{4}-\d{2}-\d{2}\.json"$/);
  const studentText = await studentExport.text();
  const studentData = JSON.parse(studentText);
  assert.equal(studentData.profile.email, fixtureEmail("student"));
  assert.ok(studentData.documents.length > 0);
  assert.equal(studentData.applications.length, applied ? 2 : 1); // the earlier file race may have created a second application
  const openApplication = studentData.applications.find((entry) => entry.id === "open_student");
  assert.ok(openApplication);
  assert.equal(openApplication.statusHistory.length, 2);
  assert.deepEqual(openApplication.messages.map((m) => m.fromMe).sort(), [false, true]);
  assert.doesNotMatch(studentText, /internalNote|Synthetic confidential review note|storagePath/);
  assert.equal((await exportData("student", "not-a-token")).status, 401);
  const employerExport = await exportData("employer", await freshToken(fixtureEmail("employer")));
  assert.equal(employerExport.status, 200);
  const employerText = await employerExport.text();
  assert.equal(JSON.parse(employerText).vacancies.find((v) => v.id === "open").applicationCount, 1);
  assert.ok(!employerText.includes(fixtureEmail("student")));
  assert.equal((await exportData("employer", await freshToken(fixtureEmail("student")))).status, 401);
  assert.equal((await exportData("employer", await freshToken(fixtureEmail("employer")), { userId: "student" })).status, 403);
  const adminChallenge = await authPost("v1/accounts:signInWithPassword", { email: "admin@example.test", password, returnSecureToken: true });
  const adminFactor = await authPost("v2/accounts/mfaSignIn:start", { mfaPendingCredential: adminChallenge.mfaPendingCredential, mfaEnrollmentId: adminChallenge.mfaInfo[0].mfaEnrollmentId, phoneSignInInfo: {} });
  const adminFresh = await authPost("v2/accounts/mfaSignIn:finalize", { mfaPendingCredential: adminChallenge.mfaPendingCredential, phoneVerificationInfo: await sms(adminFactor.phoneResponseInfo.sessionInfo) });
  assert.equal((await exportData("admin", adminFresh.idToken, { userId: "admin" })).status, 403);
  assert.equal((await exportData("admin", adminFresh.idToken, { userId: "nobody" })).status, 404);
  const adminExport = await exportData("admin", adminFresh.idToken, { userId: "student" });
  assert.equal(adminExport.status, 200);
  assert.equal((await adminExport.json()).profile.email, fixtureEmail("student"));
  const exported = await db.collection("auditLogs").where("action", "==", "user.data_exported").where("entityId", "==", "student").get();
  assert.ok(exported.docs.some((doc) => doc.get("actorId") === "admin"));
  console.log("Data export returned each person's own data, refused foreign tokens and admin targets, and audited the admin export.");


  await adminHome.goto(origin + "/admin/users");
  await adminHome.getByRole("row").filter({ hasText: "outside@example.edu" }).getByRole("button", { name: "Deactivate" }).click();
  await adminHome.getByText("Account deactivated successfully.").waitFor();
  assert.equal((await auth.getUser("outside")).disabled, true);
  const revokedByProfile = await api("/student", { headers: { Cookie: session.outside } });
  await redirectedTo(revokedByProfile, "/login");
  console.log("An existing cookie could not bypass account deactivation.");
  const burst = await Promise.all(Array.from({ length: 6 }, () => exchange(tokens.disabled)));
  assert.ok(burst.some((response) => response.status === 429 && response.headers.get("retry-after") === "60"));
  console.log("A burst crossed the shared per-account session limit and returned Retry-After.");
  assert.equal((await api("/api/session", { method: "DELETE", headers: { Cookie: session.otheremployer, Origin: origin } })).status, 200);
  await redirectedTo(await api("/employer", { headers: { Cookie: session.otheremployer } }), "/login");
  console.log("Signing out revoked the session cookie on the server.");
  const studentDocuments = db.collection("users/student/documents");
  const existing = (await studentDocuments.count().get()).data().count;
  await Promise.all(Array.from({ length: Math.max(0, 20 - existing) }, (_, index) => studentDocuments.doc(`quota${index}`).set({ ownerId: "student", applicationId: "profile", originalName: "cv.pdf", contentType: "application/pdf", size: bytes.length, storagePath: `application-documents/student/profile/quota${index}-cv.pdf` })));
  const storedBefore = (await bucket.getFiles({ prefix: "application-documents/student/" }))[0].length;
  const overQuota = new FormData();
  overQuota.set("file", new Blob([bytes], { type: "application/pdf" }), "cv.pdf");
  assert.equal((await api("/api/documents/upload", { method: "POST", headers: { Cookie: session.student, Origin: origin }, body: overQuota })).status, 409);
  assert.equal((await studentDocuments.count().get()).data().count, Math.max(existing, 20));
  assert.equal((await bucket.getFiles({ prefix: "application-documents/student/" }))[0].length, storedBefore);
  console.log("The 20-document quota refused a new upload and kept no stored file.");

  // deleteAccount is server-only TypeScript with "@/" imports; teach this Node process to load it. The action wrapper needs a request, so it is not driven here.
  const { register } = await import("node:module");
  register("data:text/javascript," + encodeURIComponent(`
    const src = ${JSON.stringify(new URL("../src/", import.meta.url).href)};
    export async function resolve(specifier, context, nextResolve) {
      if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
      if (specifier.startsWith("@/")) specifier = new URL(specifier.slice(2) + ".ts", src).href;
      else if (/^\\.\\.?\\//.test(specifier) && !/\\.\\w+$/.test(specifier)) specifier += ".ts";
      return nextResolve(specifier, context);
    }
  `));
  Object.assign(process.env, env);
  const { deleteAccount } = await import("../src/lib/account-delete.ts");
  const throwaway = [["delete-student", "student"], ["delete-student2", "student"], ["delete-employer", "employer"], ["delete-boss", "employer"], ["delete-partial", "student"], ["delete-bulk", "employer"]];
  for (const [uid, role] of throwaway) {
    const email = `${uid}@example.${role === "student" ? "edu" : "test"}`;
    await auth.createUser({ uid, email, password, emailVerified: true });
    await auth.setCustomUserClaims(uid, { role });
    await db.doc(`users/${uid}`).set({ role, accountActive: true, approved: true, email, fullName: `Test ${uid}`, createdAt: Timestamp.now() });
    await bucket.file(`application-documents/${uid}/profile/cv.pdf`).save(bytes, { resumable: false, contentType: "application/pdf" });
    await bucket.file(`profile-pictures/${uid}/avatar.png`).save(bytes, { resumable: false, contentType: "image/png" });
    await db.doc(`users/${uid}/documents/cv`).set({ ownerId: uid, originalName: "cv.pdf", storagePath: `application-documents/${uid}/profile/cv.pdf`, createdAt: Timestamp.now() });
  }
  const jobFor = (id, employerId) => db.doc(`jobs/${id}`).set({
    status: "published", title: `Delete ${id}`, employerId, employerName: `Test ${employerId}`, department: "Test Department",
    applicationDeadline: Timestamp.fromMillis(Date.now() + 86_400_000), description: "Synthetic vacancy.", applicants: 1, createdAt: Timestamp.now(),
  });
  await jobFor("delete-job-s", "delete-boss");
  await jobFor("delete-job-e", "delete-employer");
  const applicationFor = (id, jobId, studentId, employerId, currentStatus) => db.doc(`applications/${id}`).set({
    jobId, studentId, employerId, currentStatus, studentName: `Test ${studentId}`, studentEmail: `${studentId}@example.edu`, studentPhone: "123",
    studentNumber: "TP1", programme: "Test programme", coverLetter: "Synthetic cover letter.", documentId: "cv", submittedAt: Timestamp.now(),
  });
  await applicationFor("delete-app-s", "delete-job-s", "delete-student", "delete-boss", "submitted");
  await applicationFor("delete-app-e", "delete-job-e", "delete-student2", "delete-employer", "shortlisted");
  await applicationFor("delete-app-p", "delete-job-s", "delete-partial", "delete-boss", "submitted");
  await db.doc("applications/delete-app-p/messages/mine").set({ senderId: "delete-partial", text: "Partial question", createdAt: Timestamp.now() });
  const bulk = db.batch();
  for (let index = 0; index < 260; index++) bulk.set(db.doc(`applications/delete-bulk-${index}`), { employerId: "delete-bulk", studentId: "delete-nobody", currentStatus: "submitted" });
  await bulk.commit();
  await db.doc("applications/delete-app-s/messages/mine").set({ senderId: "delete-student", text: "Student question", createdAt: Timestamp.now() });
  await db.doc("applications/delete-app-s/messages/theirs").set({ senderId: "delete-boss", text: "Employer answer", createdAt: Timestamp.now() });
  await db.doc("applications/delete-app-e/messages/boss").set({ senderId: "delete-employer", text: "Employer note", createdAt: Timestamp.now() });
  const deleted = (uid) => db.collection("auditLogs").where("entityId", "==", uid).where("action", "==", "user.deleted").get();
  const files = async (prefix) => (await bucket.getFiles({ prefix }))[0].length;
  const signIn = (uid, role) => authPost("v1/accounts:signInWithPassword", { email: `${uid}@example.${role === "student" ? "edu" : "test"}`, password, returnSecureToken: true });

  await assert.rejects(deleteAccount("admin", "admin"), /Administrator/);
  assert.equal((await auth.getUser("admin")).disabled, false);
  assert.equal((await db.doc("users/admin").get()).get("accountActive"), true);
  assert.equal((await deleted("admin")).size, 0);

  await deleteAccount("delete-student", "delete-student");
  await assert.rejects(signIn("delete-student", "student"));
  assert.equal(await files("application-documents/delete-student/"), 0);
  assert.equal(await files("profile-pictures/delete-student/"), 0);
  assert.equal(await files("application-documents/delete-student2/"), 1);
  assert.equal(await files("profile-pictures/delete-student2/"), 1);
  const gone = (await db.doc("applications/delete-app-s").get()).data();
  assert.equal(gone.studentName, "Deleted user");
  assert.equal(gone.coverLetter, "");
  assert.equal(gone.studentDeleted, true);
  assert.equal((await db.doc("applications/delete-app-s/messages/mine").get()).get("text"), "Message removed");
  assert.equal((await db.doc("applications/delete-app-s/messages/theirs").get()).get("text"), "Employer answer");
  assert.equal((await db.doc("users/delete-student").get()).exists, false);
  assert.equal((await db.collection("users/delete-student/documents").get()).size, 0);
  assert.equal((await deleted("delete-student")).size, 1);
  await assert.rejects(auth.getUser("delete-student"), { code: "auth/user-not-found" });
  await deleteAccount("delete-student", "delete-student");
  assert.equal((await deleted("delete-student")).size, 1);
  assert.equal((await db.doc("applications/delete-app-e").get()).get("studentDeleted"), undefined);

  await deleteAccount("delete-employer", "admin");
  const closed = (await db.doc("jobs/delete-job-e").get()).data();
  assert.equal(closed.status, "closed");
  assert.equal(closed.employerName, "Deleted employer");
  assert.equal((await db.doc("jobs/delete-job-s").get()).get("status"), "published");
  assert.equal((await db.doc("applications/delete-app-e").get()).get("currentStatus"), "withdrawn");
  const withdrawn = (await db.collection("applications/delete-app-e/statusHistory").get()).docs.map((entry) => entry.data());
  assert.equal(withdrawn.length, 1);
  assert.equal(withdrawn[0].previousStatus, "shortlisted");
  assert.equal(withdrawn[0].newStatus, "withdrawn");
  assert.equal(withdrawn[0].changedBy, "admin");
  assert.equal(withdrawn[0].studentMessage, "The employer closed their CareerHub account, so this application has ended.");
  assert.equal((await db.doc("applications/delete-app-e/messages/boss").get()).get("text"), "Message removed");
  assert.equal((await db.doc("users/delete-employer").get()).exists, false);
  assert.equal((await deleted("delete-employer")).size, 1);
  await deleteAccount("delete-employer", "admin");
  assert.equal((await deleted("delete-employer")).size, 1);
  assert.equal((await db.collection("applications/delete-app-e/statusHistory").get()).size, 1);

  // 260 active applications are 520 writes: more than one batch.
  await deleteAccount("delete-bulk", "admin");
  const bulkLeft = (await db.collection("applications").where("employerId", "==", "delete-bulk").get()).docs;
  assert.equal(bulkLeft.length, 260);
  assert.ok(bulkLeft.every((application) => application.get("currentStatus") === "withdrawn"));
  assert.equal((await db.collectionGroup("statusHistory").where("changedBy", "==", "admin").get()).docs.filter((entry) => entry.ref.path.startsWith("applications/delete-bulk-")).length, 260);
  assert.equal((await db.doc("users/delete-bulk").get()).exists, false);

  // A deletion that stopped after step 1 is finished by the next call.
  await db.doc("users/delete-partial").update({ accountActive: false, deletionStartedAt: Timestamp.now() });
  await auth.updateUser("delete-partial", { disabled: true });
  await deleteAccount("delete-partial", "admin");
  assert.equal((await db.doc("applications/delete-app-p").get()).get("studentDeleted"), true);
  assert.equal((await db.doc("applications/delete-app-p/messages/mine").get()).get("text"), "Message removed");
  assert.equal(await files("application-documents/delete-partial/"), 0);
  assert.equal(await files("profile-pictures/delete-partial/"), 0);
  assert.equal((await db.doc("users/delete-partial").get()).exists, false);
  assert.equal((await deleted("delete-partial")).size, 1);
  await assert.rejects(auth.getUser("delete-partial"), { code: "auth/user-not-found" });

  await deleteAccount("delete-never-existed", "admin");
  assert.equal((await deleted("delete-never-existed")).size, 0);
  await auth.createUser({ uid: "delete-orphan", email: "delete-orphan@example.edu", password });
  await auth.setCustomUserClaims("delete-orphan", { role: "student" });
  await deleteAccount("delete-orphan", "admin");
  await assert.rejects(auth.getUser("delete-orphan"), { code: "auth/user-not-found" });
  await auth.createUser({ uid: "delete-roleless", email: "delete-roleless@example.edu", password });
  await applicationFor("delete-app-r", "delete-job-s", "delete-roleless", "delete-boss", "submitted");
  await applicationFor("delete-app-r2", "delete-job-s", "delete-nobody", "delete-roleless", "interview");
  await deleteAccount("delete-roleless", "admin");
  assert.equal((await db.doc("applications/delete-app-r").get()).get("studentDeleted"), true);
  assert.equal((await db.doc("applications/delete-app-r2").get()).get("currentStatus"), "withdrawn");
  await assert.rejects(auth.getUser("delete-roleless"), { code: "auth/user-not-found" });
  await auth.createUser({ uid: "delete-orphan-admin", email: "delete-orphan-admin@example.test", password });
  await auth.setCustomUserClaims("delete-orphan-admin", { role: "admin" });
  await assert.rejects(deleteAccount("delete-orphan-admin", "admin"), /Administrator/);
  assert.equal((await auth.getUser("delete-orphan-admin")).disabled, false);
  console.log("Account deletion anonymised a student, closed an employer's vacancies, was idempotent, and refused administrators.");

  // Account pages: download and delete through the real screens.
  const seedStudent = async (uid) => {
    await auth.createUser({ uid, email: `${uid}@example.edu`, password, emailVerified: true });
    await auth.setCustomUserClaims(uid, { role: "student" });
    await db.doc(`users/${uid}`).set({ role: "student", accountActive: true, approved: true, email: `${uid}@example.edu`, fullName: `Test ${uid}`, createdAt: Timestamp.now() });
  };
  const signedIn = async (uid) => {
    const page = await (await context()).newPage();
    await page.goto(origin + "/login");
    await page.getByLabel("Email address").fill(`${uid}@example.edu`);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in securely" }).click();
    await page.waitForURL("**/student");
    await page.goto(origin + "/student/account");
    return page;
  };
  const snap = async (page, name) => { if (!process.env.SCREENSHOT_DIR) return; await page.waitForTimeout(500); await page.screenshot({ path: `${screenshotDir}/${name}.png` }); };
  await seedStudent("ui-delete");
  await seedStudent("ui-export");

  const exporter = await signedIn("ui-export");
  const [downloaded] = await Promise.all([
    exporter.waitForEvent("download"),
    (async () => {
      await exporter.getByRole("button", { name: "Download my data" }).click();
      await exporter.getByRole("dialog").getByLabel("Current password").fill(password);
      await exporter.getByRole("dialog").getByRole("button", { name: "Download my data" }).click();
    })(),
  ]);
  assert.match(downloaded.suggestedFilename(), /^careerhub-data-\d{4}-\d{2}-\d{2}\.json$/);
  assert.equal(JSON.parse(await readFile(await downloaded.path(), "utf8")).profile.email, "ui-export@example.edu");
  await exporter.getByText("Your data was downloaded.").waitFor();

  const leaver = await signedIn("ui-delete");
  for (const [size, viewport] of [["390", { width: 390, height: 844 }], ["1440", { width: 1440, height: 900 }]]) {
    await leaver.setViewportSize(viewport);
    await leaver.getByRole("heading", { name: "Your data" }).scrollIntoViewIfNeeded();
    await snap(leaver, `account-your-data-${size}`);
  }
  await leaver.setViewportSize({ width: 390, height: 844 });
  const openTrigger = leaver.getByRole("button", { name: "Delete my account" });
  await openTrigger.click();
  const dialog = leaver.getByRole("dialog");
  const confirmField = dialog.getByLabel("Type DELETE to confirm");
  const destroy = dialog.getByRole("button", { name: "Delete my account" });
  await confirmField.fill("delete");
  assert.equal(await destroy.isDisabled(), true);
  await snap(leaver, "delete-dialog-390");
  await leaver.setViewportSize({ width: 1440, height: 900 });
  await snap(leaver, "delete-dialog-1440");
  await confirmField.fill("DELETE");
  await dialog.getByLabel("Current password").fill("Wrong-Password!999");
  await destroy.click();
  await dialog.getByRole("alert").waitFor();
  assert.equal((await auth.getUser("ui-delete")).disabled, false);
  assert.equal((await db.doc("users/ui-delete").get()).exists, true);
  await dialog.getByLabel("Current password").fill(password);
  await destroy.click();
  await leaver.waitForURL(origin + "/");
  assert.equal((await leaver.context().cookies()).some((cookie) => cookie.name === "apu_session"), false);
  await assert.rejects(auth.getUser("ui-delete"), { code: "auth/user-not-found" });
  const again = await (await context()).newPage();
  await again.goto(origin + "/login");
  await again.getByLabel("Email address").fill("ui-delete@example.edu");
  await again.getByLabel("Password", { exact: true }).fill(password);
  await again.getByRole("button", { name: "Sign in securely" }).click();
  await again.getByText("The email address or password is incorrect.").waitFor();
  assert.match(again.url(), /\/login/);
  console.log("Account screens: download, disabled confirm, wrong password, and real deletion passed.");

  // Admin Users page: row actions only on student and employer rows; half-deleted accounts are flagged.
  await seedStudent("ui-half");
  await db.doc("users/ui-half").update({ accountActive: false, deletionStartedAt: Timestamp.now() });
  const adminUsers = await admin.newPage();
  await adminUsers.goto(origin + "/admin/users");
  const rowFor = (email) => adminUsers.getByRole("row").filter({ has: adminUsers.getByText(email, { exact: true }) });
  await rowFor("ui-half@example.edu").getByText("Deletion incomplete").waitFor();
  for (const email of ["student@example.edu", "employer@example.test"]) {
    await rowFor(email).getByRole("button", { name: /^Delete/ }).waitFor();
    await rowFor(email).getByRole("button", { name: /^Download .+ data$/ }).waitFor();
  }
  await adminUsers.setViewportSize({ width: 1440, height: 1500 });
  await snap(adminUsers, "admin-users-1440");
  assert.equal(await rowFor("admin@example.test").getByRole("button", { name: /^(Delete|Download)/ }).count(), 0);
  console.log("Admin Users page showed Delete and Download data only on student and employer rows, and flagged the half-deleted user.");
  console.log("NOT covered here: an admin deleting or exporting through the UI (the emulator admin uses an SMS second factor; reauthenticate supports TOTP only).");
} finally {
  await browser?.close();
  next.kill();
}
