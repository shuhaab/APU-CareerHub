import { AsyncLocalStorage } from "node:async_hooks";
import { decodePDFRawStream, PDFArray, PDFContext, PDFDict, PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFString } from "pdf-lib";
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

// Link targets a reader may open: web and mail only, never file:, UNC paths (NTLM leak) or script.
const linkTarget = (target: string) => /^(?:https?|mailto):/i.test(target.trim());

// True only for well-formed attributes with exactly one hyperlink Type and one web or mail Target.
function hyperlink(attrs: string) {
  const values: Record<string, string[]> = { Type: [], Target: [] };
  const left = attrs.replace(/\s*([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (_, name: string, double?: string, single?: string) => {
    values[name]?.push(double ?? single ?? "");
    return "";
  });
  return /^\s*\/?$/.test(left) && values.Type.length === 1 && values.Target.length === 1 && linkTarget(values.Target[0]) &&
    /^http:\/\/(?:schemas\.openxmlformats\.org\/officeDocument\/2006|purl\.oclc\.org\/ooxml\/officeDocument)\/relationships\/hyperlink$/.test(values.Type[0]);
}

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
      const inspect = name === "word/document.xml" || name === "[content_types].xml" || name.endsWith(".rels");
      const chunks: Buffer[] = [];
      for await (const chunk of stream) if (inspect) chunks.push(chunk);
      if (!inspect) continue;
      const xml = Buffer.concat(chunks).toString("utf8");
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) return false;
      // External targets (remote templates, OLE links) make Word fetch a URL when the file is opened.
      if (name.endsWith(".rels")) {
        // Only plain UTF-8 text without character references, so the TargetMode test sees what Word sees.
        if (!/^\uFEFF?</.test(xml) || /\0|&#|encoding\s*=\s*["'](?!utf-8["'])/i.test(xml)) return false;
        // Word stores every hyperlink as an external relationship; drop those, then refuse any external target left.
        // Only parts that can hold a hyperlink may carry one, so settings.xml.rels cannot borrow it for a template.
        const links = /^word\/_rels\/(?:document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml\.rels$/.test(name);
        const rest = xml.replace(/<(?:[\w.-]+:)?Relationship\b([^>]*)>/g, (element, attrs: string) => links && hyperlink(attrs) ? "" : element);
        if (/TargetMode\s*=\s*["']\s*External\s*["']/i.test(rest)) return false;
      } else if (name === "word/document.xml") document = /<(?:[\w.-]+:)?document[\s>]/.test(xml) && /<\/(?:[\w.-]+:)?document\s*>/.test(xml);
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
      // 2 MB: pdf-lib builds an object per parsed token, so decoded bytes cost far more in memory.
      const budget = { left: 2 * 1024 * 1024, exceeded: false };
      const pdf = await pdfDecodeBudget.run(budget, () => PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false }));
      // pdf-lib may swallow a decode error and keep going, so check the flag as well.
      if (budget.exceeded || pdf.getPageCount() < 1 || ["OpenAction", "AA", "Names", "AcroForm"].some((key) => pdf.catalog.has(PDFName.of(key)))) return false;
      // Actions and forms can also hang off pages and their annotations. Allow only a single link,
      // in-document jump or viewer navigation action; refuse trigger (/AA) and chained (/Next) actions.
      const allowedActions = ["URI", "GoTo", "Named"].map((type) => PDFName.of(type));
      const action = (dict: unknown) => {
        if (!(dict instanceof PDFDict) || dict.has(PDFName.of("AA"))) return true;
        if (!dict.has(PDFName.of("A"))) return false;
        const a = dict.lookup(PDFName.of("A"));
        if (!(a instanceof PDFDict) || a.has(PDFName.of("Next")) || !allowedActions.includes(a.get(PDFName.of("S")) as PDFName)) return true;
        const uri = a.lookup(PDFName.of("URI"));
        return a.get(PDFName.of("S")) === allowedActions[0] &&
          !((uri instanceof PDFString || uri instanceof PDFHexString) && linkTarget(Buffer.from(uri.asBytes()).toString("latin1")));
      };
      // Outline (bookmark) items can carry actions as well; follow First/Next once each.
      const outline = [pdf.catalog.lookup(PDFName.of("Outlines"))];
      for (const seen = new Set<unknown>(); outline.length;) {
        const item = outline.pop();
        if (item === undefined || seen.has(item)) continue;
        if (action(item)) return false;
        seen.add(item);
        outline.push((item as PDFDict).lookup(PDFName.of("First")), (item as PDFDict).lookup(PDFName.of("Next")));
      }
      // Walk the page tree by hand: viewers render Kids that pdf-lib skips (inline or untyped page dicts).
      const pages = [pdf.catalog.lookup(PDFName.of("Pages"))];
      for (const seen = new Set<unknown>(); pages.length;) {
        const node = pages.pop();
        if (seen.has(node)) continue;
        seen.add(node);
        if (!(node instanceof PDFDict) || node.has(PDFName.of("AA"))) return false;
        const annots = node.lookup(PDFName.of("Annots"));
        if (annots !== undefined && !(annots instanceof PDFArray && annots.asArray().every((annot) => !action(pdf.context.lookup(annot))))) return false;
        const kids = node.lookup(PDFName.of("Kids"));
        if (kids instanceof PDFArray) pages.push(...kids.asArray().map((kid) => pdf.context.lookup(kid)));
        else if (kids !== undefined) return false;
      }
      return true;
    }
    if (mime === docxMime && /\.docx$/i.test(name)) return await validDocx(bytes);
  } catch {
    return false;
  }
  return false;
}
