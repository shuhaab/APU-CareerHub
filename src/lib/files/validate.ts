import { AsyncLocalStorage } from "node:async_hooks";
import { find, read } from "cfb";
import { decodePDFRawStream, PDFContext, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { fromBufferPromise } from "yauzl";

// pdf-lib inflates object and xref streams while loading, with no output cap, so a small PDF
// can expand to gigabytes. Every pdf-lib decoder grows its output through DecodeStream.ensureBuffer;
// charge that growth to a per-validation budget. pdf-lib does not export DecodeStream, so reach it
// through a throwaway decoder.
const pdfDecodeBudget = new AsyncLocalStorage<{ left: number; exceeded: boolean }>();
const decodeStreamProto = Object.getPrototypeOf(Object.getPrototypeOf(decodePDFRawStream(
  PDFRawStream.of(PDFContext.create().obj({ Filter: "ASCIIHexDecode" }), new Uint8Array()),
)));
if (typeof decodeStreamProto?.ensureBuffer !== "function") throw new Error("pdf-lib DecodeStream layout changed.");
const ensureBuffer: (this: { buffer: Uint8Array }, requested: number) => Uint8Array = decodeStreamProto.ensureBuffer;
decodeStreamProto.ensureBuffer = function (this: { buffer: Uint8Array }, requested: number) {
  const before = this.buffer.byteLength;
  const buffer = ensureBuffer.call(this, requested);
  const budget = pdfDecodeBudget.getStore();
  // Charge what was allocated: pdf-lib doubles the buffer, so `requested` understates growth.
  if (budget && (budget.left -= buffer.byteLength - before) < 0) {
    budget.exceeded = true;
    throw new RangeError("PDF expands beyond the allowed size.");
  }
  return buffer;
};

const docxMime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

async function validDocx(bytes: Buffer) {
  const zip = await fromBufferPromise(bytes, { lazyEntries: true, validateEntrySizes: true, strictFileNames: true });
  try {
    if (zip.entryCount > 512) return false;
    const names = new Set<string>();
    let expanded = 0;
    let document = false;
    let contentTypes = false;
    for await (const entry of zip.eachEntry()) {
      expanded += entry.uncompressedSize;
      const name = entry.fileName.toLowerCase();
      if (expanded > 25 * 1024 * 1024 || names.has(name) || entry.isEncrypted() ||
          /vba(project|data)|^word\/embeddings\//.test(name)) return false;
      names.add(name);
      if (name.endsWith("/")) continue;
      const stream = await zip.openReadStreamPromise(entry);
      const inspect = name === "word/document.xml" || name === "[content_types].xml";
      const chunks: Buffer[] = [];
      for await (const chunk of stream) if (inspect) chunks.push(chunk);
      if (!inspect) continue;
      const xml = Buffer.concat(chunks).toString("utf8");
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) return false;
      if (name === "word/document.xml") document = /<(?:[\w.-]+:)?document[\s>]/.test(xml) && /<\/(?:[\w.-]+:)?document\s*>/.test(xml);
      else contentTypes = xml.includes("application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml");
    }
    return document && contentTypes && names.has("_rels/.rels");
  } finally {
    zip.close();
  }
}

export async function validDocument(bytes: Buffer, mime: string, name: string) {
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) return false;
  try {
    if (mime === "application/pdf" && /\.pdf$/i.test(name)) {
      if (!bytes.subarray(0, 8).toString().startsWith("%PDF-") || !/%%EOF\s*$/.test(bytes.subarray(-1024).toString())) return false;
      const budget = { left: 32 * 1024 * 1024, exceeded: false };
      const pdf = await pdfDecodeBudget.run(budget, () => PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false }));
      // pdf-lib may swallow a decode error and keep going, so check the flag as well.
      return !budget.exceeded && pdf.getPageCount() > 0 && !pdf.catalog.has(PDFName.of("OpenAction")) && !pdf.catalog.has(PDFName.of("AA")) && !pdf.catalog.has(PDFName.of("Names"));
    }
    if (mime === "application/msword" && /\.doc$/i.test(name)) {
      if (bytes.subarray(0, 8).toString("hex") !== "d0cf11e0a1b11ae1") return false;
      const doc = read(bytes);
      const word = find(doc, "WordDocument")?.content;
      return !!word && word[0] === 0xec && word[1] === 0xa5 && !doc.FullPaths.some((path) => /(?:^|\/)(?:vba|macros)(?:\/|$)/i.test(path));
    }
    if (mime === docxMime && /\.docx$/i.test(name)) return await validDocx(bytes);
  } catch {
    return false;
  }
  return false;
}
