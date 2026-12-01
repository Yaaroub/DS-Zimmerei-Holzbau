// E-Mail-Vorlagen für das Kontaktformular.
// Tabellen-Layout und Inline-Styles, damit die Mails auch in Outlook, Gmail und Apple Mail sauber aussehen.
import { business, siteUrl } from "@/lib/business";

const C = {
  page: "#f4f2eb",
  card: "#ffffff",
  line: "#dadcd3",
  forest: "#182b25",
  ink: "#202920",
  muted: "#656d64",
  green: "#547d4a",
  accent: "#b7c978",
  soft: "#f7f6f0",
};
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

const PHONE_DISPLAY = "0172 975 91 34";
const PHONE_HREF = `tel:${business.telephone}`;
const ADDRESS_LINE = `${business.address.streetAddress} · ${business.address.postalCode} ${business.address.addressLocality}`;

export function escapeHtml(str) {
  return (str ?? "")
    .toString()
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const nl2br = (s) => escapeHtml(s).replace(/\n/g, "<br />");

function berlinTime(date = new Date()) {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

/* ---------------------------------------------------------------------------
   Grundgerüst
   --------------------------------------------------------------------------- */
function layout({ preheader, header, body, footer }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(business.name)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
  <tr>
    <td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:${C.card};border:1px solid ${C.line};">
        ${header}
        ${body}
      </table>
      ${footer}
    </td>
  </tr>
</table>
</body>
</html>`;
}

function brandHeader(withLogo) {
  const logo = withLogo
    ? `<td width="64" valign="middle" style="padding-right:16px;"><img src="cid:dslogo" width="64" height="64" alt="DS" style="display:block;border:0;width:64px;height:64px;" /></td>`
    : "";
  return `<tr>
  <td style="background:${C.forest};padding:22px 28px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      ${logo}
      <td valign="middle" style="font-family:${SANS};">
        <div style="font-size:17px;font-weight:700;color:#ffffff;letter-spacing:-.01em;">${escapeHtml(business.name)}</div>
        <div style="font-size:12px;color:${C.accent};letter-spacing:.08em;text-transform:uppercase;margin-top:4px;">Meisterbetrieb · Grebin bei Plön</div>
      </td>
    </tr></table>
  </td>
</tr>
<tr><td style="height:4px;line-height:4px;font-size:0;background:${C.accent};">&nbsp;</td></tr>`;
}

function button(href, label, { dark = true } = {}) {
  const bg = dark ? C.forest : C.card;
  const color = dark ? "#ffffff" : C.forest;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0;"><tr>
  <td style="background:${bg};border:1px solid ${C.forest};">
    <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 20px;font-family:${SANS};font-size:14px;font-weight:700;color:${color};text-decoration:none;">${escapeHtml(label)}</a>
  </td>
</tr></table>`;
}

/* ---------------------------------------------------------------------------
   Eingangsbestätigung an den Kunden
   Absichtlich ohne Inhalte aus dem Formular (auch ohne Namen): So lässt sich das
   Formular nicht missbrauchen, um Fremden selbst formulierte Texte zu schicken.
   --------------------------------------------------------------------------- */
const STEPS = [
  ["01", "Wir lesen Ihre Anfrage persönlich", "Zimmerermeister Dennis Steckel sieht sich Ihr Vorhaben selbst an."],
  ["02", "Wir melden uns bei Ihnen", "Per Telefon oder E-Mail, mit Rückfragen oder einem Terminvorschlag."],
  ["03", "Termin vor Ort und Angebot", "Nach der Besichtigung erhalten Sie ein unverbindliches Angebot."],
];

export function buildAutoReply({ withLogo }) {
  const subject = "Ihre Anfrage ist eingegangen – DS Zimmerei & Holzbau";

  const steps = STEPS.map(([n, title, text]) => `<tr>
  <td width="44" valign="top" style="padding:0 0 18px;font-family:${SERIF};font-size:20px;color:${C.green};">${n}</td>
  <td valign="top" style="padding:0 0 18px;font-family:${SANS};">
    <div style="font-size:15px;font-weight:700;color:${C.ink};">${title}</div>
    <div style="font-size:14px;line-height:1.55;color:${C.muted};margin-top:3px;">${text}</div>
  </td>
</tr>`).join("");

  const body = `<tr>
  <td style="padding:34px 28px 8px;font-family:${SANS};">
    <div style="font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${C.green};">Eingangsbestätigung</div>
    <h1 style="margin:12px 0 0;font-family:${SERIF};font-size:30px;line-height:1.15;font-weight:400;color:${C.ink};">Vielen Dank für<br /><em style="color:${C.green};">Ihre Anfrage.</em></h1>
    <p style="margin:18px 0 0;font-size:15px;line-height:1.65;color:${C.ink};">Guten Tag,</p>
    <p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:${C.ink};">Ihre Nachricht ist gut bei uns angekommen. Wir melden uns so bald wie möglich persönlich bei Ihnen.</p>
  </td>
</tr>
<tr>
  <td style="padding:22px 28px 6px;">
    <div style="font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${C.muted};padding-bottom:14px;border-top:1px solid ${C.line};padding-top:22px;">So geht es weiter</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>
  </td>
</tr>
<tr>
  <td style="padding:0 28px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.soft};border-left:3px solid ${C.accent};">
      <tr><td style="padding:16px 18px;font-family:${SANS};font-size:14px;line-height:1.6;color:${C.ink};">
        <strong>Tipp:</strong> Fotos helfen bei der ersten Einschätzung. Antworten Sie einfach auf diese E-Mail und hängen Sie Bilder von Dach, Fassade oder Schaden an.
      </td></tr>
    </table>
  </td>
</tr>
<tr>
  <td style="padding:22px 28px 6px;font-family:${SANS};">
    <div style="font-size:14px;line-height:1.6;color:${C.ink};"><strong>Eilt es, zum Beispiel nach einem Sturmschaden?</strong><br />Rufen Sie uns direkt an – ${escapeHtml(business.openingHours.label)}.</div>
    <div style="margin-top:14px;">
      ${button(PHONE_HREF, `Anrufen: ${PHONE_DISPLAY}`)}
      ${button(`${siteUrl}/projekte`, "Unsere Projekte ansehen", { dark: false })}
    </div>
  </td>
</tr>
<tr>
  <td style="padding:20px 28px 32px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.ink};">
    Mit freundlichen Grüßen<br />
    <span style="font-family:${SERIF};font-size:20px;color:${C.forest};">Dennis Steckel</span><br />
    <span style="font-size:13px;color:${C.muted};">Zimmerermeister · Inhaber ${escapeHtml(business.name)}</span>
  </td>
</tr>`;

  const footer = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
  <tr><td style="padding:18px 8px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};text-align:center;">
    <strong style="color:${C.ink};">${escapeHtml(business.name)}</strong> · ${escapeHtml(ADDRESS_LINE)}<br />
    <a href="${PHONE_HREF}" style="color:${C.muted};">${PHONE_DISPLAY}</a> · <a href="mailto:${business.email}" style="color:${C.muted};">${business.email}</a> · <a href="${siteUrl}" style="color:${C.muted};">ds-zimmerei-holzbau.de</a><br />
    <a href="${siteUrl}/impressum" style="color:${C.muted};">Impressum</a> · <a href="${siteUrl}/datenschutz#kontakt" style="color:${C.muted};">Datenschutz</a>
    <div style="margin-top:12px;font-size:11px;color:#8a9088;">Diese E-Mail wurde automatisch versendet, weil über unsere Website eine Anfrage mit dieser Adresse gestellt wurde. Falls Sie das nicht waren, können Sie die Nachricht einfach ignorieren.</div>
  </td></tr>
</table>`;

  const html = layout({
    preheader: "Ihre Nachricht ist angekommen – so geht es jetzt weiter.",
    header: brandHeader(withLogo),
    body,
    footer,
  });

  const text = `EINGANGSBESTÄTIGUNG

Guten Tag,

vielen Dank für Ihre Anfrage. Ihre Nachricht ist gut bei uns angekommen. Wir melden uns so bald wie möglich persönlich bei Ihnen.

SO GEHT ES WEITER
${STEPS.map(([n, title, text]) => `${n}  ${title}\n    ${text}`).join("\n")}

Tipp: Fotos helfen bei der ersten Einschätzung. Antworten Sie einfach auf diese E-Mail und hängen Sie Bilder an.

Eilt es, zum Beispiel nach einem Sturmschaden? Rufen Sie uns direkt an: ${PHONE_DISPLAY} (${business.openingHours.label}).

Mit freundlichen Grüßen
Dennis Steckel
Zimmerermeister · Inhaber ${business.name}

--
${business.name} · ${ADDRESS_LINE}
${PHONE_DISPLAY} · ${business.email} · ${siteUrl}
Impressum: ${siteUrl}/impressum · Datenschutz: ${siteUrl}/datenschutz

Diese E-Mail wurde automatisch versendet, weil über unsere Website eine Anfrage mit dieser Adresse gestellt wurde. Falls Sie das nicht waren, können Sie die Nachricht ignorieren.`;

  return { subject, html, text };
}

/* ---------------------------------------------------------------------------
   Anfrage-Mail an den Betrieb
   --------------------------------------------------------------------------- */
function detailRow(label, valueHtml) {
  return `<tr>
  <td valign="top" width="130" style="padding:9px 12px 9px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:13px;color:${C.muted};">${label}</td>
  <td valign="top" style="padding:9px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:14px;color:${C.ink};">${valueHtml}</td>
</tr>`;
}

export function buildInboxMail(data, meta) {
  const { name, email, telefon, bereich, zeitrahmen, ort, rueckruf, rueckrufZeit, nachricht } = data;
  const subjectParts = [bereich || "Allgemeine Anfrage", ort, name].filter(Boolean);
  const subject = `${rueckruf ? "[Rückruf] " : ""}Neue Anfrage: ${subjectParts.join(" – ")}`;
  const received = berlinTime(meta.date);
  const replyHref = `mailto:${email}?subject=${encodeURIComponent("Ihre Anfrage bei DS Zimmerei & Holzbau")}`;
  const telHref = telefon ? `tel:${telefon.replace(/[^\d+]/g, "")}` : "";
  const dash = `<span style="color:${C.muted};">–</span>`;

  const callback = rueckruf
    ? `<tr><td style="padding:0 28px 18px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef3e1;border-left:3px solid ${C.green};">
    <tr><td style="padding:14px 16px;font-family:${SANS};font-size:14px;line-height:1.55;color:${C.ink};">
      <strong>Rückruf erbeten</strong> unter ${escapeHtml(telefon)}${rueckrufZeit ? `<br />Wunschzeit: ${escapeHtml(rueckrufZeit)}` : ""}
    </td></tr>
  </table>
</td></tr>`
    : "";

  const body = `<tr>
  <td style="padding:28px 28px 16px;font-family:${SANS};">
    <div style="font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${C.green};">Neue Anfrage über die Website</div>
    <h1 style="margin:10px 0 4px;font-family:${SERIF};font-size:26px;line-height:1.2;font-weight:400;color:${C.ink};">${escapeHtml(bereich || "Allgemeine Anfrage")}${ort ? ` <span style="color:${C.muted};">· ${escapeHtml(ort)}</span>` : ""}</h1>
    <div style="font-size:13px;color:${C.muted};">${escapeHtml(received)}</div>
    <div style="margin-top:16px;">
      ${button(replyHref, `Antworten an ${name}`)}
      ${telefon ? button(telHref, `Anrufen: ${telefon}`, { dark: false }) : ""}
    </div>
  </td>
</tr>
${callback}
<tr>
  <td style="padding:0 28px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${detailRow("Name", escapeHtml(name))}
      ${detailRow("E-Mail", `<a href="mailto:${escapeHtml(email)}" style="color:${C.forest};">${escapeHtml(email)}</a>`)}
      ${detailRow("Telefon", telefon ? `<a href="${escapeHtml(telHref)}" style="color:${C.forest};">${escapeHtml(telefon)}</a>` : dash)}
      ${detailRow("Bereich", bereich ? escapeHtml(bereich) : dash)}
      ${detailRow("Zeitrahmen", zeitrahmen ? escapeHtml(zeitrahmen) : dash)}
      ${detailRow("Ort", ort ? escapeHtml(ort) : dash)}
    </table>
  </td>
</tr>
<tr>
  <td style="padding:18px 28px 28px;font-family:${SANS};">
    <div style="font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${C.muted};margin-bottom:10px;">Nachricht</div>
    <div style="background:${C.soft};border:1px solid ${C.line};padding:16px 18px;font-size:15px;line-height:1.65;color:${C.ink};">${nl2br(nachricht)}</div>
  </td>
</tr>`;

  const footer = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
  <tr><td style="padding:14px 8px 0;font-family:${SANS};font-size:11px;line-height:1.6;color:#8a9088;text-align:center;">
    Spamschutz-Daten: IP ${escapeHtml(meta.ip)} · ${escapeHtml(meta.userAgent || "-")}<br />
    Anfragen ohne Auftrag spätestens nach ${meta.retentionMonths} Monaten löschen (siehe Datenschutzerklärung).
  </td></tr>
</table>`;

  const html = layout({
    preheader: `${name}${ort ? ` aus ${ort}` : ""}: ${nachricht.slice(0, 90)}`,
    header: brandHeader(false),
    body,
    footer,
  });

  const text = [
    `NEUE ANFRAGE: ${bereich || "Allgemeine Anfrage"}${ort ? ` – ${ort}` : ""}`,
    received,
    "",
    rueckruf ? `>>> RÜCKRUF ERBETEN unter ${telefon}${rueckrufZeit ? ` (Wunschzeit: ${rueckrufZeit})` : ""}\n` : "",
    `Name:       ${name}`,
    `E-Mail:     ${email}`,
    `Telefon:    ${telefon || "-"}`,
    `Bereich:    ${bereich || "-"}`,
    `Zeitrahmen: ${zeitrahmen || "-"}`,
    `Ort:        ${ort || "-"}`,
    "",
    "NACHRICHT",
    nachricht,
    "",
    "--",
    `Spamschutz-Daten: IP ${meta.ip} · ${meta.userAgent || "-"}`,
    `Anfragen ohne Auftrag spätestens nach ${meta.retentionMonths} Monaten löschen.`,
  ].join("\n");

  return { subject, html, text };
}
