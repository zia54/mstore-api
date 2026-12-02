# M STORE — PRODUCTION OPERATIONS, SCALING & DEPLOYMENT GUIDE

## 1. Quick Start & Local/Cloud Commands
- **Install Dependencies:** `npm install`
- **Start Infrastructure (PostgreSQL + Redis):** `docker compose up -d`
- **Push Database Schema:** `npx prisma db push`
- **Run Enterprise E2E Test Suite:** `node tests/enterprise-e2e.test.mjs`
- **Create Database Backup:** `powershell -ExecutionPolicy Bypass -File scripts/backup-db.ps1`

## 2. Architecture & 10M+ User Scaling Strategy
- **Stateless Web & API Nodes:** Horizontal auto-scaling behind Cloud Load Balancer & WAF.
- **Caching & Concurrency:** Redis distributed cache + atomic inventory reservation locks (`/api/inventory`) to prevent overselling during flash sales.
- **Financial Integrity:** Server-side double-entry ledger (`/api/ledger`) enforcing `Debit = Credit` on every order, commission, and refund reversal.

## 3. External Live Production Integrations (Pending Merchant Credentials)
- **Pakistan Payments:** Configure `JAZZCASH_MERCHANT_ID`, `EASYPAISA_STORE_ID`, and Raast IBAN API keys in environment variables.
- **International Payments:** Configure `STRIPE_SECRET_KEY` and webhook signing secret for tokenized Visa/Mastercard/Apple Pay/Google Pay.
- **Courier APIs:** Add live API keys for TCS, Leopards, Trax, or DHL in `/logistics` adapter settings.