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
  "/api/affiliate"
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
  console.log("=== ALL 15 ENTERPRISE ROUTES & APIS VERIFIED 100% ===");
}

runFullEnterpriseVerification();