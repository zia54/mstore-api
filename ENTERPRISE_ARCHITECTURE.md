# M STORE — ENTERPRISE ARCHITECTURE, SCALING & OPERATIONS GUIDE

## 1. System Architecture
- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS (Responsive Marketplace, Admin, Seller, Affiliate, Finance, Logistics & Support Portals).
- **Backend API:** Node.js / NestJS modular architecture with OpenAPI contracts, RBAC guards, and idempotent payment/order processing.
- **Database & Ledger:** PostgreSQL with Prisma ORM, double-entry `LedgerTransaction` & `LedgerEntry` bookkeeping, and immutable `AuditLog` records.

## 2. Scaling Plan (Path to 10 Million+ Users)
- Stateless horizontally scaled application containers behind Cloud Load Balancer & WAF.
- Redis distributed cache for product catalog, session rate-limiting, and checkout stock locks.
- PostgreSQL primary-replica setup with connection pooling (PgBouncer) and read replicas for search/catalog queries.
- CDN edge caching for static assets and verified product photography.

## 3. Security & Compliance Controls
- Argon2id password hashing, JWT role-based access control (Customer, Seller, Affiliate, Support, Finance, Admin, Super Admin).
- Server-side price, tax, commission, and ledger balance calculation (zero client-side financial trust).
- PCI-DSS scope minimization via tokenized hosted payment adapters (JazzCash, EasyPaisa, Raast, Stripe/Cards).

## 4. External Dependencies Required for Live Production
- Live merchant credentials from JazzCash, EasyPaisa, Raast/Bank API, and Stripe.
- Live courier API tokens from TCS, Leopards, Trax, or DHL.
- Production PostgreSQL & Redis managed cluster credentials configured via environment variables (never committed to Git).