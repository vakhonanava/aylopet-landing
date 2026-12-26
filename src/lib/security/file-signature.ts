const text = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));

/** The browser-supplied MIME type is only a claim; this reads the first bytes. */
export async function matchesDeclaredType(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  switch (file.type) {
    case "application/pdf":
      return text(head, 0, head.length).includes("%PDF-");
    case "image/jpeg":
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case "image/png":
      return text(head, 1, 4) === "PNG" && head[0] === 0x89;
    case "image/webp":
      return text(head, 0, 4) === "RIFF" && text(head, 8, 12) === "WEBP";
    case "video/mp4":
      return text(head, 4, 8) === "ftyp";
    case "video/quicktime":
      return ["ftyp", "moov", "mdat", "wide", "free"].includes(text(head, 4, 8));
    default:
      return false;
  }
}
