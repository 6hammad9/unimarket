# UniMarket

[English](README.md) · **Deutsch**

Ein Marktplatz, auf dem Studierende einer Hochschule gebrauchte Dinge auf dem Campus kaufen und verkaufen.

**[Zur Live-Seite](https://unimarket-xi.vercel.app)**

## Funktionen

- Registrierung mit E-Mail-Bestätigung und Zurücksetzen des Passworts
- Anzeigen mit Fotos in fünf Kategorien: Bücher, Elektronik, Kleidung, Möbel, Sonstiges
- Suche und Produktseiten; die Telefonnummer ist nur nach der Anmeldung sichtbar, der Kontakt läuft direkt per Anruf oder WhatsApp
- Übersicht der eigenen Anzeigen und ein Verwaltungsbereich
- Konten, die nicht innerhalb von 24 Stunden bestätigt werden, werden automatisch gelöscht

**Technik:** React, Vite und Tailwind CSS; Node.js, Express und MongoDB (Mongoose); Anmeldung mit JWT; Cloudinary für Bilder

## Starten

Backend:

```bash
cd uni_ebay_backend
npm install
npm run dev
```

Frontend, in einem zweiten Terminal:

```bash
cd uni_ebay
npm install
npm run dev
```

Die Website läuft dann auf http://localhost:5173 und erwartet das Backend auf Port 5000. Für Links in E-Mails `CLIENT_URL=http://localhost:5173` setzen.

Das Backend liest diese Einstellungen aus einer `.env`-Datei: `MONGO_URI`, `JWT_SECRET`, `PORT`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`. Diese Datei nie veröffentlichen.

## Aufbau

```
uni_ebay/           React-Frontend
uni_ebay_backend/   REST-API, Datenbankmodelle und Routen
```
