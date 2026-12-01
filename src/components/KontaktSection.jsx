// src/components/KontaktSection.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCookieConsent } from "@/components/cookies/CookieConsentProvider";
import { business as BUSINESS } from "@/lib/business";

const PHONE_DISPLAY = "0172 975 91 34";

// Bereiche: Werte landen 1:1 in der Anfrage-Mail. Schlüssel = Slug der Leistungsseite (für ?leistung=…).
const AREAS = [
  ["dachsanierung", "Dach & Dämmung"],
  ["dachstuehle-gauben", "Gaube & Dachstuhl"],
  ["holzrahmenbau", "Holzbau & Anbau"],
  ["holzfassaden", "Fassade"],
  ["carports-terrassen", "Carport & Terrasse"],
  ["balkone-aussentreppen", "Balkon & Treppe"],
  ["innenausbau", "Innenausbau"],
  ["reparaturen", "Reparatur & Schaden"],
  ["unsicher", "Noch unsicher"],
];
const TIMINGS = ["Möglichst bald", "In den nächsten Monaten", "Noch offen"];

const NEXT_STEPS = [
  ["01", "Sie schildern Ihr Vorhaben", "Ein paar Sätze genügen. Fotos können Sie später per E-Mail nachreichen."],
  ["02", "Wir melden uns persönlich", "Zimmerermeister Dennis Steckel meldet sich mit Rückfragen oder einem Terminvorschlag."],
  ["03", "Termin vor Ort und Angebot", "Nach der Besichtigung erhalten Sie ein unverbindliches Angebot."],
];

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[0-9+()/\s-]{6,}$/;

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = "Bitte geben Sie Ihren Namen an.";
  if (!v.email.trim()) errors.email = "Bitte geben Sie Ihre E-Mail-Adresse an.";
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = "Bitte prüfen Sie die E-Mail-Adresse (z. B. name@beispiel.de).";
  if (!v.nachricht.trim()) errors.nachricht = "Bitte beschreiben Sie kurz Ihr Vorhaben.";
  if (v.rueckruf && !v.telefon.trim()) errors.telefon = "Für einen Rückruf brauchen wir Ihre Telefonnummer.";
  else if (v.telefon.trim() && !PHONE_RE.test(v.telefon.trim())) errors.telefon = "Bitte prüfen Sie die Telefonnummer.";
  if (!v.dsgvo) errors.dsgvo = "Bitte bestätigen Sie den Hinweis zum Datenschutz.";
  return errors;
}

const FIELD_ORDER = ["nachricht", "name", "email", "telefon", "dsgvo"];

function GoogleMapEmbed() {
  const { effective, acceptAll } = useCookieConsent();

  if (!effective.external) {
    return (
      <div className="cf-map-placeholder">
        <p>Die Karte wird von Google Maps geladen. Dabei werden Daten an Google übertragen.</p>
        <div className="cf-map-actions">
          <button type="button" onClick={acceptAll}>Karte laden</button>
          <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer">In Google Maps öffnen</a>
        </div>
      </div>
    );
  }

  return (
    <div className="cf-map">
      <iframe
        title={`Standort ${BUSINESS.name} in Google Maps`}
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2334.1809263008035!2d10.483522811669367!3d54.19458047243291!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47b267e6e06c85e1%3A0x2d127a08d29f8f8f!2sDS%20Zimmerei%20%26%20Holzbau!5e0!3m2!1sde!2sde!4v1768941897096!5m2!1sde!2sde"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return <p id={id} className="cf-error">{message}</p>;
}

export default function KontaktSection() {
  const [values, setValues] = useState({
    bereich: "",
    zeitrahmen: "",
    nachricht: "",
    ort: "",
    name: "",
    email: "",
    telefon: "",
    rueckruf: false,
    rueckrufZeit: "",
    dsgvo: false,
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [serverMessage, setServerMessage] = useState("");
  const [result, setResult] = useState(null);

  // Spamschutz: Bots senden sofort ab. Gemessen wird nur die Dauer seit dem Laden –
  // mit der monotonen Browser-Uhr, damit eine falsch gestellte Geräteuhr keine Rolle spielt.
  const formStartedAt = useRef(0);
  const formRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    formStartedAt.current = performance.now();
    // Vorauswahl aus Links wie /kontakt?leistung=dachsanierung oder /kontakt?ort=Plön
    const params = new URLSearchParams(window.location.search);
    const area = AREAS.find(([slug]) => slug === params.get("leistung"));
    const place = (params.get("ort") || "").slice(0, 80);
    if (area || place) {
      setValues((v) => ({ ...v, bereich: area ? area[1] : v.bereich, ort: place || v.ort }));
    }
  }, []);

  useEffect(() => {
    if ((status === "sent" || status === "failed") && resultRef.current) resultRef.current.focus();
  }, [status]);

  const set = (key) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setValues((v) => {
      const next = { ...v, [key]: value };
      if (attempted) setErrors(validate(next));
      return next;
    });
  };

  const choose = (key, value) => setValues((v) => ({ ...v, [key]: v[key] === value ? "" : value }));

  const describedBy = (key, hint) => [hint, errors[key] ? `${key}-error` : null].filter(Boolean).join(" ") || undefined;

  const mailtoFallback = () => {
    const lines = [
      values.bereich && `Bereich: ${values.bereich}`,
      values.zeitrahmen && `Zeitrahmen: ${values.zeitrahmen}`,
      values.ort && `Ort: ${values.ort}`,
      "",
      values.nachricht,
      "",
      values.name,
      values.telefon && `Telefon: ${values.telefon}`,
      values.rueckruf && `Bitte um Rückruf${values.rueckrufZeit ? ` (${values.rueckrufZeit})` : ""}`,
    ].filter((line) => line !== false && line !== undefined);
    const subject = `Anfrage: ${values.bereich || "Vorhaben"}${values.ort ? ` – ${values.ort}` : ""}`;
    return `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAttempted(true);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = FIELD_ORDER.find((key) => found[key]);
      formRef.current?.elements[first]?.focus();
      return;
    }

    setStatus("sending");
    setServerMessage("");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25_000);

    try {
      const formData = new FormData();
      for (const [key, value] of Object.entries(values)) {
        if (typeof value === "boolean") {
          if (value) formData.set(key, "ja");
        } else {
          formData.set(key, value.trim());
        }
      }
      const elapsed = formStartedAt.current ? Math.round(performance.now() - formStartedAt.current) : 0;
      formData.set("formElapsedMs", String(elapsed));

      const res = await fetch("/api/contact", { method: "POST", body: formData, signal: controller.signal });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.ok === false) {
        // 400er-Meldungen des Servers sind für Besucher verständlich formuliert; alles andere nicht.
        setServerMessage(res.status >= 400 && res.status < 500 && data?.error ? data.error : "");
        setStatus("failed");
        return;
      }

      setResult({ name: values.name.trim().split(/\s+/)[0], email: values.email.trim(), autoReply: Boolean(data?.autoReply), rueckruf: values.rueckruf });
      setStatus("sent");
    } catch (error) {
      setServerMessage(error?.name === "AbortError" ? "Die Verbindung hat zu lange gedauert." : "");
      setStatus("failed");
    } finally {
      clearTimeout(timeout);
    }
  };

  const resetForm = () => {
    setValues((v) => ({ ...v, bereich: "", zeitrahmen: "", nachricht: "", ort: "", rueckruf: false, rueckrufZeit: "", dsgvo: false }));
    setAttempted(false);
    setErrors({});
    setResult(null);
    setStatus("idle");
    formStartedAt.current = performance.now();
  };

  return (
    <section id="kontakt" className="cf-section" aria-labelledby="kontakt-heading">
      <div className="page-wrap cf-grid">
        {/* ---------------------------------------------------------------- Formular */}
        <div className="cf-card">
          {status === "sent" && result ? (
            <div ref={resultRef} tabIndex={-1} role="status" className="cf-success">
              <p className="eyebrow">Anfrage gesendet</p>
              <h2 id="kontakt-heading">Vielen Dank{result.name ? `, ${result.name}` : ""}.<br /><em>Wir melden uns.</em></h2>
              <p>
                Ihre Anfrage ist bei uns angekommen. Dennis Steckel meldet sich persönlich bei Ihnen
                {result.rueckruf ? " – wie gewünscht telefonisch." : "."}
              </p>
              {result.autoReply ? (
                <p className="cf-success-note">Eine Eingangsbestätigung ist unterwegs an <strong>{result.email}</strong>. Bitte schauen Sie auch im Spam-Ordner nach.</p>
              ) : null}
              <p className="cf-success-note">Fotos helfen bei der ersten Einschätzung: Schicken Sie sie gern an <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.</p>
              <div className="cf-success-actions">
                <Link href="/projekte" className="button button-dark">Projekte ansehen</Link>
                <button type="button" className="cf-link-button" onClick={resetForm}>Weitere Anfrage senden</button>
              </div>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="kontakt-heading">
              <div className="cf-head">
                <p className="eyebrow">Anfrageformular</p>
                <h2 id="kontakt-heading">Ihr Vorhaben<br /><em>in wenigen Schritten.</em></h2>
                <p>Pflichtfelder sind mit * markiert. Alles andere hilft uns, Sie schneller und genauer zu beraten.</p>
              </div>

              {/* Honeypot: für Menschen unsichtbar */}
              <div className="cf-hp" aria-hidden="true">
                <label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} /></label>
              </div>

              <fieldset className="cf-step">
                <legend><span>01</span> Worum geht es?</legend>
                <div className="cf-chips" role="group" aria-label="Bereich auswählen">
                  {AREAS.map(([slug, label]) => (
                    <button key={slug} type="button" aria-pressed={values.bereich === label} onClick={() => choose("bereich", label)}>{label}</button>
                  ))}
                </div>
                <p className="cf-sub">Wann soll es losgehen?</p>
                <div className="cf-chips" role="group" aria-label="Zeitrahmen auswählen">
                  {TIMINGS.map((label) => (
                    <button key={label} type="button" aria-pressed={values.zeitrahmen === label} onClick={() => choose("zeitrahmen", label)}>{label}</button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="cf-step">
                <legend><span>02</span> Ihr Vorhaben</legend>
                <div className="cf-field">
                  <label htmlFor="cf-nachricht">Was soll gemacht werden? *</label>
                  <textarea
                    id="cf-nachricht"
                    name="nachricht"
                    rows={5}
                    maxLength={6000}
                    value={values.nachricht}
                    onChange={set("nachricht")}
                    placeholder="z. B. Unser Dach von 1975 soll neu gedeckt und gedämmt werden, dazu wünschen wir uns eine Gaube zur Gartenseite."
                    aria-invalid={errors.nachricht ? "true" : "false"}
                    aria-describedby={describedBy("nachricht", "cf-nachricht-hint")}
                  />
                  <p id="cf-nachricht-hint" className="cf-hint">Hilfreich: Gebäudeart und Baujahr, ungefähre Größe, bekannte Schäden.</p>
                  <FieldError id="nachricht-error" message={errors.nachricht} />
                </div>
                <div className="cf-field">
                  <label htmlFor="cf-ort">Ort oder PLZ des Objekts</label>
                  <input id="cf-ort" name="ort" type="text" maxLength={80} autoComplete="address-level2" value={values.ort} onChange={set("ort")} placeholder="z. B. 24306 Plön" />
                </div>
              </fieldset>

              <fieldset className="cf-step">
                <legend><span>03</span> So erreichen wir Sie</legend>
                <div className="cf-row">
                  <div className="cf-field">
                    <label htmlFor="cf-name">Name *</label>
                    <input id="cf-name" name="name" type="text" maxLength={120} autoComplete="name" value={values.name} onChange={set("name")} aria-invalid={errors.name ? "true" : "false"} aria-describedby={describedBy("name")} />
                    <FieldError id="name-error" message={errors.name} />
                  </div>
                  <div className="cf-field">
                    <label htmlFor="cf-email">E-Mail *</label>
                    <input id="cf-email" name="email" type="email" maxLength={200} autoComplete="email" inputMode="email" value={values.email} onChange={set("email")} aria-invalid={errors.email ? "true" : "false"} aria-describedby={describedBy("email")} />
                    <FieldError id="email-error" message={errors.email} />
                  </div>
                </div>
                <div className="cf-field">
                  <label htmlFor="cf-telefon">Telefon {values.rueckruf ? "*" : <span className="cf-optional">(optional)</span>}</label>
                  <input id="cf-telefon" name="telefon" type="tel" maxLength={60} autoComplete="tel" inputMode="tel" value={values.telefon} onChange={set("telefon")} placeholder="z. B. 0172 1234567" aria-invalid={errors.telefon ? "true" : "false"} aria-describedby={describedBy("telefon")} />
                  <FieldError id="telefon-error" message={errors.telefon} />
                </div>
                <label className="cf-check">
                  <input type="checkbox" name="rueckruf" checked={values.rueckruf} onChange={set("rueckruf")} />
                  <span>Bitte rufen Sie mich zurück.</span>
                </label>
                {values.rueckruf ? (
                  <div className="cf-field cf-indent">
                    <label htmlFor="cf-rueckrufZeit">Wann passt es Ihnen? <span className="cf-optional">(optional)</span></label>
                    <input id="cf-rueckrufZeit" name="rueckrufZeit" type="text" maxLength={140} value={values.rueckrufZeit} onChange={set("rueckrufZeit")} placeholder="z. B. werktags ab 16 Uhr" />
                  </div>
                ) : null}
              </fieldset>

              <div className="cf-submit">
                <label className="cf-check">
                  <input type="checkbox" name="dsgvo" checked={values.dsgvo} onChange={set("dsgvo")} aria-invalid={errors.dsgvo ? "true" : "false"} aria-describedby={describedBy("dsgvo")} />
                  <span>
                    Ich habe die <a href="/datenschutz#kontakt" target="_blank">Datenschutzerklärung</a> zur Kenntnis genommen.
                    Meine Angaben werden nur zur Bearbeitung meiner Anfrage verwendet. *
                  </span>
                </label>
                <FieldError id="dsgvo-error" message={errors.dsgvo} />

                {status === "failed" ? (
                  <div ref={resultRef} tabIndex={-1} role="alert" className="cf-failed">
                    <p><strong>Ihre Anfrage konnte gerade nicht gesendet werden.</strong>{serverMessage ? ` ${serverMessage}` : ""}</p>
                    <p>Ihre Angaben bleiben erhalten. Versuchen Sie es noch einmal oder erreichen Sie uns direkt:</p>
                    <div className="cf-failed-actions">
                      <a href={`tel:${BUSINESS.telephone}`}>Anrufen: {PHONE_DISPLAY}</a>
                      <a href={mailtoFallback()}>Per E-Mail senden</a>
                    </div>
                  </div>
                ) : null}

                <button type="submit" className="button button-dark cf-button" disabled={status === "sending"}>
                  {status === "sending" ? "Wird gesendet …" : "Anfrage senden"}
                </button>
                <p className="cf-hint">Unverbindlich und kostenlos. Bitte keine sensiblen Daten wie Gesundheitsangaben eintragen.</p>
              </div>
            </form>
          )}
        </div>

        {/* ---------------------------------------------------------------- Seitenspalte */}
        <aside className="cf-aside" aria-label="Direkter Kontakt">
          <div className="cf-direct">
            <p className="eyebrow">Lieber direkt?</p>
            <a className="cf-phone" href={`tel:${BUSINESS.telephone}`}>{PHONE_DISPLAY}</a>
            <p className="cf-hours">{BUSINESS.openingHours.label}</p>
            <a className="cf-mail" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
            <a className="cf-rating" href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">★★★★★</span> {BUSINESS.googleRating.value} bei {BUSINESS.googleRating.count} Google-Bewertungen
            </a>
          </div>

          <div className="cf-next">
            <p className="eyebrow">So geht es weiter</p>
            <ol>
              {NEXT_STEPS.map(([n, title, text]) => (
                <li key={n}><span>{n}</span><div><strong>{title}</strong><p>{text}</p></div></li>
              ))}
            </ol>
          </div>

          <div className="cf-place">
            <p className="eyebrow">Standort</p>
            <address>
              <strong>{BUSINESS.name}</strong><br />
              Zimmerermeister Dennis Steckel<br />
              {BUSINESS.address.streetAddress}, {BUSINESS.address.postalCode} {BUSINESS.address.addressLocality}
            </address>
            <p className="cf-hint">Für den Kreis Plön, Kiel und Umgebung.</p>
            <GoogleMapEmbed />
          </div>
        </aside>
      </div>
    </section>
  );
}
