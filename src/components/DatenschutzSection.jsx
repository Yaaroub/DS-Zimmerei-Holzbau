import Link from "next/link";
import { business, privacy } from "@/lib/business";

/*
 * Datenschutzerklärung – an die tatsächlich eingesetzte Technik angepasst:
 * Hosting bei Vercel, Vercel Speed Insights, Kontaktformular mit SMTP-Versand,
 * Einwilligungs-Cookie, Google Maps nach Einwilligung, reine Links zu Profilen.
 * Offene Angaben kommen aus `privacy` in src/lib/business.js.
 */

function Missing({ children }) {
  return (
    <mark className="privacy-missing">[Bitte ergänzen: {children}]</mark>
  );
}

function Section({ id, number, title, children }) {
  return (
    <section id={id} className="privacy-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>
        <span>{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ExternalLink({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const sections = [
  ["verantwortlicher", "Verantwortlicher"],
  ["ueberblick", "Überblick"],
  ["hosting", "Hosting und Server-Protokolle"],
  ["cookies", "Cookies und lokaler Speicher"],
  ["speed-insights", "Messung der Ladegeschwindigkeit"],
  ["kontakt", "Kontaktformular, E-Mail und Telefon"],
  ["google-maps", "Google Maps"],
  ["links", "Links zu Google, Instagram und Facebook"],
  ["schriften", "Schriftarten"],
  ["rechte", "Ihre Rechte"],
  ["sonstiges", "Sonstiges"],
];

export default function DatenschutzSection() {
  const { address } = business;
  const retention = privacy.inquiryRetentionMonths;

  return (
    <section id="datenschutz" className="privacy-page">
      <div className="page-wrap privacy-layout">
        <aside className="privacy-toc" aria-label="Inhalt der Datenschutzerklärung">
          <p className="eyebrow">Inhalt</p>
          <ol>
            {sections.map(([id, title]) => (
              <li key={id}><a href={`#${id}`}>{title}</a></li>
            ))}
          </ol>
        </aside>

        <div className="privacy-body">
          <header className="privacy-head">
            <p className="eyebrow">Datenschutz</p>
            <h1>Datenschutzerklärung</h1>
            <p>
              Hier erfahren Sie, welche personenbezogenen Daten beim Besuch dieser Website verarbeitet werden, wofür
              und auf welcher Rechtsgrundlage – und welche Rechte Sie haben. Stand: {privacy.updated}.
            </p>
          </header>

          <Section id="verantwortlicher" number="01" title="Verantwortlicher">
            <p>
              <strong>{business.name}</strong><br />
              Inhaber: Zimmerermeister Dennis Steckel<br />
              {address.streetAddress}, {address.postalCode} {address.addressLocality}, Deutschland<br />
              Telefon: <a href={`tel:${business.telephone}`}>0172 975 91 34</a><br />
              E-Mail: <a href={`mailto:${business.email}`}>{business.email}</a>
            </p>
            <p>Ein Datenschutzbeauftragter ist für unseren Betrieb gesetzlich nicht vorgeschrieben. Wenden Sie sich bei Fragen direkt an uns.</p>
          </Section>

          <Section id="ueberblick" number="02" title="Überblick">
            <ul>
              <li>Beim Aufruf der Seiten verarbeitet unser Hosting-Anbieter technische Zugriffsdaten.</li>
              <li>Wir setzen genau ein Cookie: Es speichert Ihre Auswahl im Cookie-Hinweis.</li>
              <li>Wir messen die Ladegeschwindigkeit der Seiten ohne Cookies und ohne Nutzerprofile.</li>
              <li>Wenn Sie uns schreiben, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten.</li>
              <li>Die Google-Maps-Karte lädt nur, wenn Sie zustimmen.</li>
              <li>Werbe- oder Tracking-Dienste setzen wir nicht ein. Wir verkaufen keine Daten.</li>
            </ul>
          </Section>

          <Section id="hosting" number="03" title="Hosting und Server-Protokolle">
            <p>
              Diese Website wird bei <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, USA,
              betrieben. Beim Aufruf jeder Seite verarbeitet Vercel automatisch die Daten, die Ihr Browser übermittelt:
              IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, zuvor besuchte Seite (Referrer), Browser und
              Betriebssystem. Das ist nötig, um die Seite auszuliefern, Angriffe abzuwehren und Fehler zu beheben.
            </p>
            <p>
              Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren und stabilen Website (Art. 6 Abs. 1
              lit. f DSGVO). Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO). Daten können dabei
              in die USA übermittelt werden; Vercel ist nach dem EU-US Data Privacy Framework zertifiziert, ergänzend
              gelten die Standardvertragsklauseln der EU-Kommission (Art. 45, 46 DSGVO). Die Protokolldaten werden nur
              für begrenzte Zeit gespeichert. Mehr dazu: <ExternalLink href="https://vercel.com/legal/privacy-policy">Datenschutzerklärung von Vercel</ExternalLink>.
            </p>
            <p>Die Verbindung zu unserer Website ist per TLS verschlüsselt (erkennbar an „https://“).</p>
          </Section>

          <Section id="cookies" number="04" title="Cookies und lokaler Speicher">
            <p>Wir setzen ausschließlich ein technisch notwendiges Cookie und speichern denselben Wert zusätzlich im lokalen Speicher Ihres Browsers:</p>
            <div className="privacy-table" role="table" aria-label="Eingesetzte Cookies">
              <div role="row"><span role="columnheader">Name</span><span role="cell"><code>ds_cookie_consent_v2</code></span></div>
              <div role="row"><span role="columnheader">Zweck</span><span role="cell">Speichert, ob Sie externe Inhalte (Google Maps) zugelassen haben, damit der Hinweis nicht bei jedem Besuch erscheint</span></div>
              <div role="row"><span role="columnheader">Inhalt</span><span role="cell">Ihre Auswahl und der Zeitpunkt der Entscheidung – keine Kennung, keine IP-Adresse</span></div>
              <div role="row"><span role="columnheader">Speicherdauer</span><span role="cell">180 Tage, danach fragen wir erneut</span></div>
              <div role="row"><span role="columnheader">Rechtsgrundlage</span><span role="cell">§ 25 Abs. 2 Nr. 2 TDDDG (unbedingt erforderlich), Art. 6 Abs. 1 lit. c und f DSGVO (Nachweis der Einwilligung)</span></div>
            </div>
            <p>
              Ihre Auswahl können Sie jederzeit über „Cookie-Einstellungen“ im Seitenfuß ändern. Sie können das Cookie
              auch in Ihrem Browser löschen; dann erscheint der Hinweis beim nächsten Besuch erneut.
            </p>
          </Section>

          <Section id="speed-insights" number="05" title="Messung der Ladegeschwindigkeit (Vercel Speed Insights)">
            <p>
              Um zu erkennen, ob Seiten zu langsam laden, nutzen wir Vercel Speed Insights von Vercel Inc. (Anschrift
              siehe oben). Dabei werden Messwerte zur Ladegeschwindigkeit zusammen mit der aufgerufenen Seite sowie Art
              von Gerät, Betriebssystem und Browser übermittelt. Nach Angaben von Vercel werden dafür keine Cookies
              gesetzt, keine IP-Adressen gespeichert und keine Profile über einzelne Besucher gebildet; wir sehen nur
              zusammengefasste Werte.
            </p>
            <p>
              Rechtsgrundlage ist unser berechtigtes Interesse an einer schnell und fehlerfrei funktionierenden Website
              (Art. 6 Abs. 1 lit. f DSGVO). Zur Übermittlung in die USA gilt das unter „Hosting“ Gesagte. Sie können der
              Messung jederzeit widersprechen (siehe „Ihre Rechte“) oder sie durch einen Inhaltsblocker in Ihrem Browser
              verhindern.
            </p>
          </Section>

          <Section id="kontakt" number="06" title="Kontaktformular, E-Mail und Telefon">
            <p>
              Wenn Sie uns über das Kontaktformular schreiben, verarbeiten wir Ihre Angaben: Name und E-Mail-Adresse
              (Pflicht), Ihre Nachricht (Pflicht) sowie freiwillig Telefonnummer, Anschrift des Vorhabens, Betreff,
              gewünschte Leistung und Rückrufwunsch. Die Anfragehilfe oberhalb des Formulars arbeitet nur in Ihrem
              Browser und übermittelt nichts, bis Sie das Formular absenden.
            </p>
            <p>
              Zum Schutz vor Missbrauch und Spam werden beim Absenden außerdem Ihre <strong>IP-Adresse, die
              Browserkennung (User-Agent) und der Zeitpunkt</strong> in die Anfrage-E-Mail an uns übernommen. Zusätzlich
              zählen wir die Zahl der Anfragen je IP-Adresse für zehn Minuten, um massenhaftes Absenden zu verhindern;
              danach wird dieser Zähler gelöscht.
            </p>
            <p>
              Die Anfrage wird als E-Mail über den Mailserver von <strong>{privacy.mailProvider}</strong> versendet und
              in unserem E-Mail-Postfach dort gespeichert. IONOS verarbeitet die Daten in unserem Auftrag (Art. 28
              DSGVO) in Rechenzentren in der EU.
            </p>
            <p>
              Nach dem Absenden erhalten Sie eine automatische Eingangsbestätigung an die angegebene E-Mail-Adresse.
              Sie enthält keine Inhalte aus Ihrer Anfrage.
            </p>
            <p>
              Dasselbe gilt sinngemäß, wenn Sie uns direkt per E-Mail schreiben oder anrufen.
            </p>
            <p>
              Rechtsgrundlage ist die Durchführung vorvertraglicher Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO), bei
              allgemeinen Fragen unser berechtigtes Interesse an der Beantwortung (Art. 6 Abs. 1 lit. f DSGVO); für die
              IP-Adresse und den Spamschutz ebenfalls Art. 6 Abs. 1 lit. f DSGVO. Die Angaben sind freiwillig – ohne
              Name, E-Mail-Adresse und Nachricht können wir eine Anfrage über das Formular jedoch nicht bearbeiten.
            </p>
            <p>
              <strong>Speicherdauer:</strong> Kommt kein Auftrag zustande, löschen wir Ihre Anfrage{" "}
              {retention ? <>spätestens {retention} Monate</> : <Missing>Anzahl Monate, z. B. 6</Missing>} nach dem
              letzten Kontakt – auch aus dem E-Mail-Postfach. Wird ein Auftrag erteilt, bewahren wir die Unterlagen so lange auf, wie es die gesetzlichen
              Aufbewahrungspflichten verlangen (in der Regel 6 bzw. 10 Jahre nach § 147 AO und § 257 HGB).
            </p>
          </Section>

          <Section id="google-maps" number="07" title="Google Maps">
            <p>
              Auf der Kontaktseite können Sie eine Karte von Google Maps anzeigen lassen. Anbieter ist Google Ireland
              Limited, Gordon House, Barrow Street, Dublin 4, Irland. Die Karte wird <strong>erst geladen, wenn Sie
              zustimmen</strong>. Dann überträgt Ihr Browser unter anderem Ihre IP-Adresse an Google; Google kann dabei
              Cookies setzen. Eine Übermittlung an die Google LLC in den USA ist möglich; Google ist nach dem EU-US Data
              Privacy Framework zertifiziert.
            </p>
            <p>
              Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie
              jederzeit mit Wirkung für die Zukunft über „Cookie-Einstellungen“ im Seitenfuß widerrufen. Mehr dazu:{" "}
              <ExternalLink href="https://policies.google.com/privacy?hl=de">Datenschutzerklärung von Google</ExternalLink>.
            </p>
          </Section>

          <Section id="links" number="08" title="Links zu Google, Instagram und Facebook">
            <p>
              Wir verlinken auf unser Google-Unternehmensprofil sowie auf Instagram und Facebook. Das sind einfache
              Links: Erst wenn Sie einen davon anklicken, werden Sie zum jeweiligen Anbieter weitergeleitet, und erst
              dann erhält dieser Daten von Ihnen. Für die Verarbeitung dort ist der jeweilige Anbieter verantwortlich
              (Google Ireland Limited bzw. Meta Platforms Ireland Limited).
            </p>
          </Section>

          <Section id="schriften" number="09" title="Schriftarten">
            <p>
              Die Website verwendet die auf Ihrem Gerät vorhandenen Systemschriften. Es werden keine Schriften von
              externen Servern (etwa Google Fonts) geladen.
            </p>
          </Section>

          <Section id="rechte" number="10" title="Ihre Rechte">
            <p>Sie haben gegenüber uns das Recht auf</p>
            <ul>
              <li>Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO),</li>
              <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
              <li>Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
              <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
              <li>Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).</li>
            </ul>
            <p className="privacy-highlight">
              <strong>Widerspruchsrecht (Art. 21 DSGVO):</strong> Soweit wir Daten auf Grundlage berechtigter Interessen
              verarbeiten (Art. 6 Abs. 1 lit. f DSGVO), können Sie aus Gründen, die sich aus Ihrer besonderen Situation
              ergeben, jederzeit widersprechen. Eine formlose Nachricht an{" "}
              <a href={`mailto:${business.email}`}>{business.email}</a> genügt.
            </p>
            <p>
              <strong>Beschwerderecht (Art. 77 DSGVO):</strong> Sie können sich bei einer Datenschutz-Aufsichtsbehörde
              beschweren. Für uns zuständig ist das Unabhängige Landeszentrum für Datenschutz Schleswig-Holstein (ULD),
              Holstenstraße 98, 24103 Kiel,{" "}
              <ExternalLink href="https://www.datenschutzzentrum.de">www.datenschutzzentrum.de</ExternalLink>.
            </p>
          </Section>

          <Section id="sonstiges" number="11" title="Sonstiges">
            <p>
              Eine automatisierte Entscheidungsfindung oder ein Profiling (Art. 22 DSGVO) findet nicht statt. Wir passen
              diese Erklärung an, wenn sich die Website oder die Rechtslage ändert; es gilt die jeweils hier
              veröffentlichte Fassung.
            </p>
            <p>
              Angaben zum Anbieter finden Sie im <Link href="/impressum">Impressum</Link>.
            </p>
          </Section>
        </div>
      </div>
    </section>
  );
}
