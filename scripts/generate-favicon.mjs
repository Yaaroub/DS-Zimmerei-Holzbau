import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = await readFile(new URL("../public/search-icon.svg", import.meta.url));
const png = await sharp(source).resize(96, 96).png().toBuffer();
const apple = await sharp(source).resize(180, 180).png().toBuffer();

// ICO accepts a PNG payload; keep 96px for a crisp search-result icon.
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
  writeFile(new URL("../src/favicon.ico", import.meta.url), Buffer.concat([icoHeader, png])),
  writeFile(new URL("../public/favicon-96.png", import.meta.url), png),
  writeFile(new URL("../public/apple-touch-icon.png", import.meta.url), apple),
]);
