import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const logo = await readFile(new URL("../public/ds-logo-340.webp", import.meta.url));
const background = "#2b2b2b";
const icon = (size) => sharp(logo)
  .resize(size, size)
  .flatten({ background })
  .png()
  .toBuffer();
const png = await icon(96);
const apple = await icon(180);

// Use the same original logo as the header. ICO accepts a PNG payload.
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader.writeUInt8(96, 6);
icoHeader.writeUInt8(96, 7);
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(png.length, 14);
icoHeader.writeUInt32LE(22, 18);

await Promise.all([
  writeFile(new URL("../public/favicon.ico", import.meta.url), Buffer.concat([icoHeader, png])),
  writeFile(new URL("../public/favicon-96.png", import.meta.url), png),
  writeFile(new URL("../public/apple-touch-icon.png", import.meta.url), apple),
]);
