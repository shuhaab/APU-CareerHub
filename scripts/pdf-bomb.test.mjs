import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { validDocument } from "../src/lib/files/validate.ts";

// A valid one-page PDF plus an empty object stream padded with `size` bytes of whitespace.
const onePagePdf = (size) => {
  const body = deflateSync(Buffer.alloc(size, " "));
  return Buffer.concat([
    Buffer.from([
      "%PDF-1.7",
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj",
      `4 0 obj\n<< /Type /ObjStm /N 0 /First 0 /Filter /FlateDecode /Length ${body.length} >>\nstream\n`,
    ].join("\n"), "latin1"),
    body,
    Buffer.from("\nendstream\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n", "latin1"),
  ]);
};

test("PDF uploads that inflate past the decode budget are rejected", async () => {
  assert.equal(await validDocument(onePagePdf(512 * 1024), "application/pdf", "cv.pdf"), true);
  // 4 MB of padding deflates to about 4 KB: a small upload that expands past the 2 MB budget.
  const bomb = onePagePdf(4 * 1024 * 1024);
  assert.ok(bomb.length < 5 * 1024 * 1024);
  assert.equal(await validDocument(bomb, "application/pdf", "cv.pdf"), false);
});
