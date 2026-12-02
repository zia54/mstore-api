# M STORE — FINAL RELEASE & GO-LIVE READINESS CHECKLIST

## Completed in Codebase
- Customer storefront, 5-image product galleries, wishlist, comparison, and seller storefronts
- Server-side `scrypt` authentication, rate limiting, OWASP headers, and RBAC portals
- Double-entry financial ledger (`Debit = Credit`), idempotent payment checks, and invoice math
- Super Admin governance, seller KYC approval/suspension, and immutable audit logs
- Atomic stock reservation (anti-overselling), checkout-to-ledger linking, and anti-fraud affiliate engine
- Logistics dispatch API, support ticket API, Prisma + Neon PostgreSQL sync, E2E test suite, and backup script

## Remaining External / Operational Items (Requires Live Merchant & Domain Setup)
1. Add live merchant credentials (`JAZZCASH_*`, `EASYPAISA_*`, `STRIPE_SECRET_KEY`) in Vercel Environment Variables.
2. Add live courier API keys (`TCS_API_KEY`, `LEOPARDS_API_KEY`, `TRAX_API_TOKEN`) and email/SMS keys (`RESEND_API_KEY` / `TWILIO_*`).
3. Attach custom domain in Vercel with active HTTPS and run periodic database backups (`scripts/backup-db.ps1`).