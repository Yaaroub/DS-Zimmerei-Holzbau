// src/app/api/contact/route.js
import nodemailer from "nodemailer";
import { business, privacy } from "@/lib/business";
import { buildAutoReply, buildInboxMail } from "./mails";
import { MAIL_LOGO_PNG_BASE64 } from "./mailLogo";

export const runtime = "nodejs"; // nodemailer braucht die Node-Laufzeit
export const dynamic = "force-dynamic";

/* --------------------------------------------------------------------------
   Grenzwerte
   Vercel-Funktionen nehmen höchstens ca. 4,5 MB pro Anfrage an. Die Grenzen
   liegen deshalb darunter, damit Besucher eine verständliche Meldung bekommen.
   -------------------------------------------------------------------------- */
const MAX_REQUEST_BYTES = 4_400_000;
const MAX_FILES = 4;
const MAX_FILE_BYTES = 4_000_000;
const MAX_TOTAL_BYTES = 4_000_000;
const MIN_FILL_MS = 3_000; // schneller füllt kein Mensch das Formular aus

// Höchstens 5 Anfragen pro IP in 10 Minuten.
const RATE_WINDOW_S = 600;
const RATE_MAX = 5;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* --------------------------------------------------------------------------
   Herkunft prüfen: nur Formularsendungen von der eigenen Seite annehmen.
   Vergleich mit dem Host der Anfrage, damit es auf der Live-Domain, in
   Vercel-Vorschauen und lokal gleichermaßen funktioniert.
   -------------------------------------------------------------------------- */
function assertSameOrigin(req) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) throw new HttpError(403, "Anfrage nicht erlaubt.");
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Anfrage nicht erlaubt.");
  }
  if (originHost !== host) throw new HttpError(403, "Anfrage nicht erlaubt.");
}

function getClientIp(req) {
  // Auf Vercel setzt die Plattform diese Header selbst; der erste Eintrag ist der Client.
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/* --------------------------------------------------------------------------
   Rate-Limit
   Mit Upstash/Vercel KV (REST-Variablen gesetzt) gilt das Limit über alle
   Server-Instanzen hinweg. Ohne diese Variablen greift ein Speicher pro Instanz.
   -------------------------------------------------------------------------- */
const memoryStore = globalThis.__contactRateStore || new Map();
globalThis.__contactRateStore = memoryStore;

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function countRequest(ip) {
  const redis = redisConfig();
  if (redis) {
    try {
      const key = `contact:rate:${ip}`;
      const res = await fetch(`${redis.url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${redis.token}`, "Content-Type": "application/json" },
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(RATE_WINDOW_S), "NX"]]),
        cache: "no-store",
      });
      if (res.ok) {
        const [incr] = await res.json();
        if (typeof incr?.result === "number") return incr.result;
      }
    } catch (e) {
      console.warn("RATE_LIMIT_STORE_UNAVAILABLE", e?.message || e);
    }
  }

  const now = Date.now();
  const entry = memoryStore.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_S * 1000) {
    memoryStore.set(ip, { count: 1, start: now });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

async function rateLimitOrThrow(ip) {
  const count = await countRequest(ip);
  if (count > RATE_MAX) {
    throw new HttpError(429, "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.");
  }
}

/* --------------------------------------------------------------------------
   Eingaben
   -------------------------------------------------------------------------- */
function cleanText(v, max = 4000) {
  const s = (v ?? "").toString().trim();
  // Steuerzeichen (inkl. Zeilenumbrüche) entfernen: verhindert Header-Injection in Betreff und Dateinamen.
  const safe = s.replace(/[\u0000-\u001F\u007F]/g, " ");
  return safe.length > max ? safe.slice(0, max) + "…" : safe;
}

function cleanMultiline(v, max = 6000) {
  const s = (v ?? "").toString().replace(/\r\n?/g, "\n").trim();
  const safe = s.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ");
  return safe.length > max ? safe.slice(0, max) + "…" : safe;
}

function isValidEmail(email) {
  // Bewusst streng: keine Leerzeichen, Kommas, Semikolons, Klammern oder Anführungszeichen,
  // damit der Mail-Parser die Adresse nicht in mehrere Empfänger aufteilen kann.
  return email.length <= 200 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);
}

/* --------------------------------------------------------------------------
   Dateianhänge: nur Fotos und PDFs, geprüft am tatsächlichen Dateiinhalt.
   SVG ist ausgeschlossen, weil es Skripte enthalten kann.
   -------------------------------------------------------------------------- */
const FILE_TYPES = {
  jpg: { mime: "image/jpeg", ext: [".jpg", ".jpeg"] },
  png: { mime: "image/png", ext: [".png"] },
  webp: { mime: "image/webp", ext: [".webp"] },
  heic: { mime: "image/heic", ext: [".heic", ".heif"] },
  pdf: { mime: "application/pdf", ext: [".pdf"] },
};

function detectFileType(bytes) {
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(0, 5) === "%PDF-") return "pdf";
  if (ascii(4, 8) === "ftyp" && ["heic", "heix", "hevc", "heim", "heis", "mif1", "msf1"].includes(ascii(8, 12))) return "heic";
  return null;
}

async function readAttachments(fd) {
  const files = fd.getAll("files").filter((f) => typeof f === "object" && f && "arrayBuffer" in f && f.size > 0 && (f.name || "").trim());

  if (files.length > MAX_FILES) throw new HttpError(400, `Bitte maximal ${MAX_FILES} Dateien anhängen.`);

  let total = 0;
  const attachments = [];
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) throw new HttpError(400, `Eine Datei ist zu groß (max. ${MAX_FILE_BYTES / 1e6} MB).`);
    total += file.size;
    if (total > MAX_TOTAL_BYTES) throw new HttpError(400, `Anhänge insgesamt zu groß (max. ${MAX_TOTAL_BYTES / 1e6} MB). Größere Fotos gern per E-Mail nachreichen.`);

    const buffer = Buffer.from(await file.arrayBuffer());
    const type = detectFileType(buffer.subarray(0, 16));
    const name = cleanText(file.name, 140).replace(/[\\/]/g, "_");
    const lowerName = name.toLowerCase();
    if (!type || !FILE_TYPES[type].ext.some((ext) => lowerName.endsWith(ext))) {
      throw new HttpError(400, "Nur Fotos (JPG, PNG, WebP, HEIC) oder PDF-Dateien sind erlaubt.");
    }

    attachments.push({ filename: name, content: buffer, contentType: FILE_TYPES[type].mime });
  }
  return attachments;
}

/* --------------------------------------------------------------------------
   Versand
   -------------------------------------------------------------------------- */
function assertEnv() {
  const required = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "MAIL_FROM", "MAIL_TO"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error("CONTACT_CONFIG_MISSING", missing.join(", "));
    throw new HttpError(500, "Serverfehler. Bitte später erneut versuchen.");
  }
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    // Keine Datei- oder URL-Zugriffe beim Zusammenbauen der Mail zulassen.
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

// Absender mit Anzeigenamen; ist MAIL_FROM schon im Format "Name <adresse>", bleibt es unverändert.
function sender(name) {
  const from = process.env.MAIL_FROM;
  return from.includes("<") ? from : { name, address: from };
}

async function sendAutoReply(transporter, email) {
  const flag = (process.env.CONTACT_SEND_AUTOREPLY || "").trim().toLowerCase();
  if (!["true", "1", "yes", "y", "on"].includes(flag)) return false;

  const mail = buildAutoReply({ withLogo: true });
  try {
    await transporter.sendMail({
      from: sender(business.name),
      to: email,
      replyTo: process.env.MAIL_TO,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
      attachments: [{ filename: "ds-logo.png", content: Buffer.from(MAIL_LOGO_PNG_BASE64, "base64"), cid: "dslogo", contentType: "image/png" }],
    });
    return true;
  } catch (e) {
    // Die Anfrage selbst ist angekommen; eine fehlgeschlagene Bestätigung bricht nichts ab.
    console.error("AUTOREPLY_ERROR", e?.code || e?.message || e);
    return false;
  }
}

/* --------------------------------------------------------------------------
   Handler
   -------------------------------------------------------------------------- */
export async function POST(req) {
  try {
    assertSameOrigin(req);

    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("multipart/form-data")) {
      throw new HttpError(415, "Ungültige Anfrage.");
    }
    const length = Number(req.headers.get("content-length") || 0);
    if (length > MAX_REQUEST_BYTES) {
      throw new HttpError(413, "Die Anhänge sind zu groß (max. 4 MB insgesamt). Größere Fotos gern per E-Mail nachreichen.");
    }

    const ip = getClientIp(req);
    await rateLimitOrThrow(ip);
    assertEnv();

    const fd = await req.formData();

    // Spamschutz ohne Cookies und ohne Drittanbieter:
    // 1. verstecktes Feld, das nur Bots ausfüllen; 2. Mindestzeit zum Ausfüllen.
    // Die Dauer misst der Browser selbst (unabhängig von der Geräteuhr).
    // Bots bekommen eine Erfolgsmeldung, damit sie nicht weiter probieren.
    const elapsedMs = Number(fd.get("formElapsedMs"));
    if (cleanText(fd.get("website"), 200) || !Number.isFinite(elapsedMs) || elapsedMs < MIN_FILL_MS) {
      return Response.json({ ok: true }, { status: 200 });
    }

    const data = {
      name: cleanText(fd.get("name"), 120),
      email: cleanText(fd.get("email"), 200),
      telefon: cleanText(fd.get("telefon"), 60),
      nachricht: cleanMultiline(fd.get("nachricht"), 6000),
      bereich: cleanText(fd.get("bereich"), 80),
      zeitrahmen: cleanText(fd.get("zeitrahmen"), 80),
      ort: cleanText(fd.get("ort"), 80),
      rueckruf: (fd.get("rueckruf") || "").toString() === "ja",
      rueckrufZeit: cleanText(fd.get("rueckrufZeit"), 140),
      dsgvo: (fd.get("dsgvo") || "").toString() === "ja",
    };

    if (!data.name) throw new HttpError(400, "Bitte geben Sie Ihren Namen an.");
    if (!data.email || !isValidEmail(data.email)) throw new HttpError(400, "Bitte geben Sie eine gültige E-Mail-Adresse an.");
    if (!data.nachricht) throw new HttpError(400, "Bitte beschreiben Sie Ihr Vorhaben / Projekt.");
    if (!data.dsgvo) throw new HttpError(400, "Bitte bestätigen Sie, dass Sie die Datenschutzerklärung zur Kenntnis genommen haben.");
    if (data.rueckruf && !data.telefon) throw new HttpError(400, "Für einen Rückruf benötigen wir Ihre Telefonnummer.");

    const attachments = await readAttachments(fd);
    const userAgent = cleanText(req.headers.get("user-agent"), 300);
    const mail = buildInboxMail(data, { ip, userAgent, date: new Date(), retentionMonths: privacy.inquiryRetentionMonths });

    const transporter = createTransporter();
    await transporter.sendMail({
      from: sender("Website-Anfrage"),
      to: process.env.MAIL_TO,
      replyTo: data.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      attachments,
    });

    const autoReply = await sendAutoReply(transporter, data.email);

    return Response.json({ ok: true, autoReply }, { status: 200 });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status >= 500) {
      console.error("CONTACT_API_ERROR", { code: err?.code, responseCode: err?.responseCode, command: err?.command, message: err?.message });
    }
    const message = err instanceof HttpError ? err.message : "Serverfehler. Bitte später erneut versuchen.";
    return Response.json({ ok: false, error: message }, { status });
  }
}
