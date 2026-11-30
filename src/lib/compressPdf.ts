import zlib from "zlib";
import sharp from "sharp";
import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  type PDFDict,
  type PDFObject,
} from "pdf-lib";

/** Same ceiling as uploaded images: nothing wider/taller than this survives. */
const MAX_DIMENSION = 2000;
const JPEG_QUALITY = 78;
/** Lossless (Flate) images smaller than this are left alone: usually logos and icons, which JPEG would blur. */
const MIN_FLATE_BYTES = 60 * 1024;

export type PdfCompressionResult = {
  buffer: Buffer;
  imagesRecompressed: number;
};

const name = (dict: PDFDict, key: string) => {
  const v = dict.lookup(PDFName.of(key));
  return v instanceof PDFName ? v.decodeText() : undefined;
};
const num = (dict: PDFDict, key: string) => {
  const v = dict.lookup(PDFName.of(key));
  return v instanceof PDFNumber ? v.asNumber() : undefined;
};

/** Single filter name, or undefined if there is none / a filter chain we don't handle. */
function singleFilter(dict: PDFDict): string | undefined {
  const f = dict.lookup(PDFName.of("Filter"));
  if (f instanceof PDFName) return f.decodeText();
  if (f instanceof PDFArray && f.size() === 1) {
    const only = f.lookup(0);
    if (only instanceof PDFName) return only.decodeText();
  }
  return undefined;
}

/** Channel count for the colour spaces we can safely re-encode as plain RGB/Gray JPEG. */
function channels(dict: PDFDict): 1 | 3 | undefined {
  const cs = dict.lookup(PDFName.of("ColorSpace"));
  if (cs instanceof PDFName) {
    const n = cs.decodeText();
    if (n === "DeviceRGB") return 3;
    if (n === "DeviceGray") return 1;
    return undefined;
  }
  // [/ICCBased <<... /N 3>>]
  if (cs instanceof PDFArray && cs.size() === 2) {
    const kind = cs.lookup(0);
    const profile = cs.lookup(1);
    if (
      kind instanceof PDFName &&
      kind.decodeText() === "ICCBased" &&
      profile instanceof PDFRawStream
    ) {
      const n = num(profile.dict, "N");
      if (n === 3 || n === 1) return n;
    }
  }
  return undefined;
}

/** Returns re-encoded JPEG bytes for an image XObject, or null to keep the original. */
async function recompressImage(stream: PDFRawStream) {
  const d = stream.dict;
  if (name(d, "Subtype") !== "Image") return null;
  if (d.has(PDFName.of("ImageMask")) || d.has(PDFName.of("Decode"))) return null;

  const width = num(d, "Width");
  const height = num(d, "Height");
  const ch = channels(d);
  if (!width || !height || !ch || num(d, "BitsPerComponent") !== 8) return null;

  const filter = singleFilter(d);
  let input: ReturnType<typeof sharp>;

  if (filter === "DCTDecode") {
    input = sharp(Buffer.from(stream.contents));
  } else if (filter === "FlateDecode") {
    if (stream.contents.length < MIN_FLATE_BYTES) return null;
    const parms = d.lookup(PDFName.of("DecodeParms"));
    if (parms) return null; // PNG predictors etc. — not worth the risk
    const raw = zlib.inflateSync(Buffer.from(stream.contents));
    if (raw.length !== width * height * ch) return null;
    input = sharp(raw, { raw: { width, height, channels: ch } });
  } else {
    return null;
  }

  const resized = input.resize({
    width: MAX_DIMENSION,
    height: MAX_DIMENSION,
    fit: "inside",
    withoutEnlargement: true,
  });
  const pipeline = ch === 1 ? resized.toColourspace("b-w") : resized.toColourspace("srgb");
  const { data, info } = await pipeline
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  if (data.length >= stream.contents.length) return null;
  return { data, width: info.width, height: info.height, gray: ch === 1 };
}

/**
 * Shrinks a PDF without changing how it looks: large embedded photos are downscaled
 * to MAX_DIMENSION and re-encoded as JPEG, then the file is rewritten with compressed
 * object streams. Returns the original bytes whenever the result isn't smaller or the
 * PDF can't be parsed (e.g. encrypted), so an upload never fails because of this step.
 */
export async function compressPdf(input: Buffer): Promise<PdfCompressionResult> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(input, { updateMetadata: false });
  } catch (err) {
    console.warn("[PDF Compression] Could not parse PDF, uploading as-is:", err);
    return { buffer: input, imagesRecompressed: 0 };
  }

  let imagesRecompressed = 0;
  const entries: [PDFRef, PDFObject][] = doc.context.enumerateIndirectObjects();

  for (const [ref, obj] of entries) {
    if (!(obj instanceof PDFRawStream)) continue;
    try {
      const out = await recompressImage(obj);
      if (!out) continue;

      const dict = obj.dict.clone(doc.context);
      dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
      dict.delete(PDFName.of("DecodeParms"));
      dict.set(PDFName.of("Width"), PDFNumber.of(out.width));
      dict.set(PDFName.of("Height"), PDFNumber.of(out.height));
      dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
      dict.set(PDFName.of("ColorSpace"), PDFName.of(out.gray ? "DeviceGray" : "DeviceRGB"));
      dict.set(PDFName.of("Length"), PDFNumber.of(out.data.length));

      doc.context.assign(ref, PDFRawStream.of(dict, new Uint8Array(out.data)));
      imagesRecompressed++;
    } catch (err) {
      console.warn(`[PDF Compression] Skipped image ${ref.toString()}:`, err);
    }
  }

  try {
    const bytes = Buffer.from(await doc.save({ useObjectStreams: true }));
    if (bytes.length >= input.length) return { buffer: input, imagesRecompressed: 0 };
    return { buffer: bytes, imagesRecompressed };
  } catch (err) {
    console.warn("[PDF Compression] Could not re-save PDF, uploading as-is:", err);
    return { buffer: input, imagesRecompressed: 0 };
  }
}
