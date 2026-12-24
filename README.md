# Wolt-style Delivery API

An educational delivery-commerce backend built with Node.js, Express and MongoDB. This is an independent learning project, not an official Wolt product.

## Features

- Users, authentication and role-based access.
- Businesses, categories and product management.
- Customer addresses, carts and orders.
- Promotional banners and Cloudinary image uploads.
- Separate routes, controllers, services, models and Joi validators.

## Stack

Express 5, Mongoose, MongoDB, Joi, JWT, bcrypt, Helmet, express-rate-limit and Cloudinary.

## Local setup (PowerShell)

Use Node.js 24 and a separate disposable MongoDB database. Do not point this preparation copy at an existing or production database.

```powershell
npm ci
Copy-Item .env.example .env
# Set a private SECRET_KEY and a disposable MongoDB connection in .env.
npm start
```

The API defaults to `http://localhost:8000`; `GET /` is a basic health endpoint. Run only one project on port 8000 at a time. Successful image uploads require your own Cloudinary configuration.

## Verification

See `PORTFOLIO_STATUS.md` for actual results. The existing `npm test` is a placeholder, not a test suite. Core workflows were verified against an isolated local MongoDB database with synthetic records. Cloudinary uploads were not tested.

## Scope and limitations

This repository contains the backend only. All 17 current functional checks passed, including business-owner creation, cart checkout and order acceptance. Cloud uploads and production deployment remain unverified.

## Local demo accounts

For a disposable local MongoDB database whose name starts with `portfolio_`, create synthetic demo accounts after configuring `.env`:

```powershell
$env:DEMO_PASSWORD = "ChooseYourOwn8"
node scripts/create-demo-users.js
Remove-Item Env:DEMO_PASSWORD
```

Use your own temporary password of 8–14 characters. The helper creates `demo-user@example.com` and `demo-admin@example.com`, plus `demo-business@example.com`. Existing accounts are left unchanged. The helper refuses remote databases and database names outside the `portfolio_` prefix. Do not use these accounts or passwords for a public deployment.

## Project context

Educational portfolio project. Preparation added setup documentation and verification; see `PORTFOLIO_STATUS.md` for the exact validation scope. This is a local demonstration, not a production deployment.
