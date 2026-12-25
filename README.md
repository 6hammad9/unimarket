# UniMarket

**English** · [Deutsch](README.de.md)

A marketplace where students of a university buy and sell used things on campus.

**[Open the live site](https://unimarket-xi.vercel.app)**

## What it does

- Registration with email verification and password reset
- Listings with photos in five categories: books, electronics, clothing, furniture, other
- Search and product pages; the seller's phone number is visible only after login, and buyers call or use WhatsApp
- Dashboard for your own listings and an admin area
- Accounts that are not verified within 24 hours are deleted automatically

**Stack:** React, Vite and Tailwind CSS; Node.js, Express and MongoDB (Mongoose); JWT login; Cloudinary for images

## Run it

Backend:

```bash
cd uni_ebay_backend
npm install
npm run dev
```

Frontend, in a second terminal:

```bash
cd uni_ebay
npm install
npm run dev
```

The website then runs on http://localhost:5173 and expects the backend on port 5000. For links in emails, set `CLIENT_URL=http://localhost:5173`.

The backend reads these settings from a `.env` file: `MONGO_URI`, `JWT_SECRET`, `PORT`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`. Never commit this file.

## Structure

```
uni_ebay/           React frontend
uni_ebay_backend/   REST API, database models and routes
```
