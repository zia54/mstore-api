import assert from "node:assert";

const endpoints = [
  "https://mstore-api.vercel.app/",
  "https://mstore-api.vercel.app/login",
  "https://mstore-api.vercel.app/affiliate",
  "https://mstore-api.vercel.app/finance",
  "https://mstore-api.vercel.app/logistics",
  "https://mstore-api.vercel.app/support",
  "https://mstore-api.vercel.app/policies"
];

async function runSuite() {
  for (const url of endpoints) {
    const res = await fetch(url);
    assert.strictEqual(res.status, 200, `Expected 200 OK for ${url}`);
    console.log(`PASS: ${url} -> ${res.status}`);
  }
  console.log("ALL M STORE ENTERPRISE SMOKE TESTS PASSED.");
}

runSuite();