# MU 1(8) West - Projektwebseite

Statische Webseite (HTML, CSS, JavaScript) ohne Build-Schritt.
Schriften und Bilder liegen lokal. Einziger externer Dienst ist die Umfeldkarte von Google Maps, die beim Scrollen in den Kartenbereich automatisch geladen wird.

## Struktur

```
index.html          Startseite
impressum.html      Impressum (Platzhalter ergänzen!)
datenschutz.html    Datenschutzerklärung (Entwurf, prüfen lassen!)
404.html            Fehlerseite für GitHub Pages
robots.txt
.nojekyll           GitHub Pages ohne Jekyll ausliefern
.gitignore          schließt .claude/ (lokale Vorschau-Konfiguration) aus
assets/css/style.css
assets/js/main.js
assets/fonts/       Inter Tight (Headlines), Manrope (Text) (selbst gehostet)
assets/img/         Visualisierungen, Pläne, Logo, Social-Media-Bild
```

## Lokal ansehen

`index.html` im Browser öffnen genügt. Für einen Test wie im Netz einen lokalen Webserver im Ordner starten.

## Veröffentlichung über GitHub Pages

1. Neues Repository anlegen und den Inhalt dieses Ordners (ohne `.claude/`) hochladen.
2. Repository > Settings > Pages: Source "Deploy from a branch", Branch `main`, Ordner `/ (root)`.
3. Eigene Domain unter "Custom domain" eintragen (legt eine Datei `CNAME` an), DNS beim Domain-Anbieter setzen
   (CNAME auf `<benutzer>.github.io` bzw. A-Records von GitHub Pages), danach "Enforce HTTPS" aktivieren
   und die Domain im GitHub-Konto verifizieren.

## Domain

Live unter https://mu1-8.de (GitHub Pages, Datei `CNAME`). DNS liegt bei Raidboxes (ns1-4.raidboxes.net):
A-Records `@` auf 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 und CNAME `www` auf den
`<benutzer>.github.io`-Host. Canonical, og:url, og:image, `robots.txt` und `sitemap.xml` sind auf die Domain eingestellt.

## Vor dem Go-live klären

- Impressum: nach munichig.de ausgefüllt (HRB 257382, Geschäftsführung Teodor Enev). Ein Telefon ist nicht angegeben; als zweiter schneller Kontaktweg neben der E-Mail empfehlenswert.
- Datenschutz: Entwurfsvermerke für den Go-live entfernt (Hoster GitHub, Stand November 2026, Kontakt info@munichig.de). Weiterhin durch den Datenschutzbeauftragten prüfen lassen, vor allem Abschnitt 3a (Google Maps lädt ohne Einwilligung, Abmahnrisiko) und ob ein DSB zu nennen ist.
- Kontakt: info@munichig.de ist eingetragen. Für Mietinteressenten ist eine benannte Ansprechperson mit Telefon empfehlenswert.
- Freigaben: Nennung "H2i Asset Management GmbH" als Asset Manager & Investor inkl. Formulierung zum Pensionsvermögen eines DAX-Konzerns, Bildrechte der Visualisierungen und der BIM-Ansichten.
- Ausstattungsangaben (Raumhöhen, Aufzüge, Anlieferung, Stellplätze, Übergabezustand) mit Planung abgleichen.
- Wohneinheiten: Die Seite nennt durchgängig 104 Wohneinheiten. Im Wohnungsmix sind die 36 Clustereinheiten und das 1-Zimmer-Apartment als "Apartments" (37) zusammengefasst; 2-Zi. 24, 3-Zi. 22, 4-Zi. 16, 5-Zi. 5.
- Google Maps: API-Schlüssel ist in `index.html` am Container `[data-gmap]` (`data-key`) eingetragen. In der Google Cloud Console unbedingt auf die Website-Domain beschränken (HTTP-Referrer) und nur die Maps JavaScript API zulassen; der Schlüssel ist im Quelltext öffentlich sichtbar. Die Karte lädt ohne vorherige Einwilligung: Datenschutzerklärung Abschnitt 3a vom DSB prüfen lassen.
- Bildrechte: Freigabe für die offiziellen Visualisierungen liegt laut Auftraggeber vor. Verwendet: `quartier-visualisierung.jpg` und `quartier-masterplan.jpg` (ARGE Max Dudler / Hilmer Sattler Architekten), `quartier-stadtplatz.jpg` (Fink+Jocher, Landeshauptstadt München), Luftbilder 2023 aus den Auslobungsunterlagen. `quartier-modell.png` ist eine eigene Darstellung aus dem Bebauungsplan Nr. 1989. Nicht mehr eingebunden: `quartier-drohne.jpg`, `quartier-lageplan.png`.

## Inhalte pflegen

- Gewerbeeinheiten: `index.html`, Abschnitt `id="flaechen"` (Karten `article.unit`) und die Auswahlliste im Formular (`#f-flaeche`).
- Umfeld-Orte: `assets/js/main.js`, Liste `POIS` (Kategorie, Name, Meter, Richtung, Gehminuten); die Kartenposition wird daraus berechnet.
- Lage im Quartier: `index.html`, Abschnitt `id="quartier"`; Beschriftungen sind `span.ql` mit Prozent-Positionen auf dem jeweiligen Bild.
- Logo: `assets/img/logo.svg` (Bildmarke + Schriftzug), in der Navigation als Inline-SVG, Favicon `assets/img/favicon.svg`.
- E-Mail-Empfänger des Formulars: Attribut `data-mailto` am Formular `#anfrage`.
