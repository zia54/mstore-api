import assert from "node:assert";

const BASE = process.env.MSTORE_URL || "https://mstore-api.vercel.app";

const pages = [
  "/",
  "/login",
  "/store",
  "/affiliate",
  "/finance",
  "/logistics",
  "/support",
  "/admin-governance",
  "/policies"
];

const getApis = [
  "/api/health",
  "/api/rbac-check",
  "/api/ledger",
  "/api/governance",
  "/api/inventory",
  "/api/affiliate",
  "/api/payments/gateways",
  "/api/integrations/status",
  "/api/logistics/dispatch",
  "/api/support/tickets",
  "/api/seller/payouts",
  "/api/catalog",
  "/api/disputes",
  "/api/system/metrics",
  "/api/orders/track",
  "/api/sellers",
  "/api/audit-logs",
  "/api/readiness"
];

async function runFullEnterpriseVerification() {
  console.log("=== M STORE ENTERPRISE E2E & API VERIFICATION ===");
  for (const p of pages) {
    const res = await fetch(`${BASE}${p}`);
    assert.strictEqual(res.status, 200, `Page failed: ${p}`);
    console.log(`[PASS] UI Route: ${p} -> 200 OK`);
  }
  for (const api of getApis) {
    const res = await fetch(`${BASE}${api}`);
    assert.strictEqual(res.status, 200, `API failed: ${api}`);
    const data = await res.json();
    assert.ok(data, `Empty JSON from ${api}`);
    console.log(`[PASS] API Route: ${api} -> 200 OK`);
  }
  console.log("=== ALL 27 ENTERPRISE ROUTES & APIS VERIFIED 100% ===");
}

runFullEnterpriseVerification();