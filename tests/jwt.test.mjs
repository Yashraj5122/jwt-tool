import * as jose from "jose";

const SECRET = "my-very-long-secret-key-that-is-at-least-32-chars!!";
const ENCODED_SECRET = new TextEncoder().encode(SECRET);

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✕ ${label}`);
  }
}

async function assertRejects(fn, label) {
  try {
    await fn();
    failed++;
    console.error(`  ✕ ${label} (expected rejection, but it passed)`);
  } catch {
    passed++;
    console.log(`  ✓ ${label}`);
  }
}

// ---- Test 1: Decode a known JWT ----
console.log("\n1. JWT Decode");
{
  const header = { alg: "HS256", typ: "JWT" };
  const payload = { sub: "123", name: "Test", iat: 1700000000 };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader(header)
    .sign(ENCODED_SECRET);

  const decodedHeader = jose.decodeProtectedHeader(jwt);
  const decodedPayload = jose.decodeJwt(jwt);
  const parts = jwt.split(".");

  assert(decodedHeader.alg === "HS256", "Decodes header alg");
  assert(decodedPayload.sub === "123", "Decodes payload sub");
  assert(decodedPayload.name === "Test", "Decodes payload name");
  assert(parts.length === 3, "Token has 3 parts");
  assert(typeof parts[2] === "string" && parts[2].length > 0, "Has signature");
}

// ---- Test 2: Encode with HS256 ----
console.log("\n2. JWT Encode (HS256)");
{
  const payload = { sub: "456", role: "admin", iat: Math.floor(Date.now() / 1000) };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .sign(ENCODED_SECRET);

  assert(typeof jwt === "string", "Returns a string");
  assert(jwt.split(".").length === 3, "Has 3 dot-separated parts");

  const decoded = jose.decodeJwt(jwt);
  assert(decoded.sub === "456", "Encoded sub matches");
  assert(decoded.role === "admin", "Encoded role matches");
}

// ---- Test 3: Encode with HS384 and HS512 ----
console.log("\n3. JWT Encode (HS384, HS512)");
for (const alg of ["HS384", "HS512"]) {
  const payload = { test: true, alg };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg })
    .sign(ENCODED_SECRET);
  assert(jwt.split(".").length === 3, `Encodes with ${alg}`);
}

// ---- Test 4: Verify valid HS256 ----
console.log("\n4. JWT Verify (valid)");
{
  const payload = { sub: "789", scope: "read" };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  const { payload: verified } = await jose.jwtVerify(jwt, ENCODED_SECRET);
  assert(verified.sub === "789", "Verifies valid token");
  assert(verified.scope === "read", "Verifies payload claims");
}

// ---- Test 5: Verify with wrong secret ----
console.log("\n5. JWT Verify (wrong secret)");
{
  const payload = { sub: "789" };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  const wrongSecret = new TextEncoder().encode("wrong-secret-that-is-different-12345678!!");
  await assertRejects(
    () => jose.jwtVerify(jwt, wrongSecret),
    "Rejects token with wrong secret",
  );
}

// ---- Test 6: Verify expired token ----
console.log("\n6. JWT Verify (expired)");
{
  const payload = { sub: "expired-test", exp: 1000000 };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  await assertRejects(
    () => jose.jwtVerify(jwt, ENCODED_SECRET),
    "Rejects expired token",
  );
}

// ---- Test 7: alg:none rejection ----
console.log("\n7. JWT Verify (alg:none)");
{
  const tokenParts = [
    btoa(JSON.stringify({ alg: "none", typ: "JWT" })),
    btoa(JSON.stringify({ sub: "123" })),
    "",
  ].map((s) =>
    s.replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")
  );
  const unsignedJwt = tokenParts.join(".");

  await assertRejects(
    () => jose.jwtVerify(unsignedJwt, ENCODED_SECRET),
    "Rejects alg:none token",
  );
}

// ---- Test 8: Decode with special claims ----
console.log("\n8. JWT Decode (special claims)");
{
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: "https://auth.example.com",
    aud: ["client-app", "admin-portal"],
    exp: now + 3600,
    nbf: now,
    iat: now,
    jti: "unique-id-123",
  };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  const decoded = jose.decodeJwt(jwt);
  assert(decoded.iss === "https://auth.example.com", "Decodes issuer");
  assert(Array.isArray(decoded.aud), "Decodes array audience");
  assert(typeof decoded.exp === "number", "Decodes expiration");
  assert(typeof decoded.jti === "string", "Decodes JWT ID");
}

// ---- Test 9: Empty secret edge case ----
console.log("\n9. Edge cases");
{
  const emptyPayload = {};
  await assertRejects(
    () => new jose.SignJWT(emptyPayload)
      .setProtectedHeader({ alg: "HS256" })
      .sign(new TextEncoder().encode("")),
    "Empty secret fails (as expected)",
  );
}

// ---- Test 10: Large payload ----
console.log("\n10. Large payload");
{
  const largePayload = { data: "x".repeat(5000), sub: "large-test" };
  const jwt = await new jose.SignJWT(largePayload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);
  assert(jwt.length > 5000, "Large payload encoded successfully");
}

// ---- Test 11: RS256 encode + decode (asymmetric) ----
console.log("\n11. RS256 Encode/Decode");
{
  const { publicKey, privateKey } = await jose.generateKeyPair("RS256");
  const payload = { sub: "asymmetric-test", role: "admin", iat: Math.floor(Date.now() / 1000) };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "RS256" })
    .sign(privateKey);

  const decodedHeader = jose.decodeProtectedHeader(jwt);
  const decodedPayload = jose.decodeJwt(jwt);
  assert(decodedHeader.alg === "RS256", "RS256 header alg");
  assert(decodedPayload.sub === "asymmetric-test", "RS256 decode payload");

  const { payload: verified } = await jose.jwtVerify(jwt, publicKey);
  assert(verified.sub === "asymmetric-test", "RS256 verify with public key");
}

// ---- Test 12: Token with nbf (not before) claim ----
console.log("\n12. JWT Verify (future nbf)");
{
  const futureNbf = Math.floor(Date.now() / 1000) + 3600;
  const payload = { sub: "nbf-test", nbf: futureNbf };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  await assertRejects(
    () => jose.jwtVerify(jwt, ENCODED_SECRET),
    "Rejects token with future nbf",
  );
}

// ---- Test 13: Decode empty string ----
console.log("\n13. Decode empty string");
{
  await assertRejects(
    () => jose.decodeProtectedHeader(""),
    "decodeProtectedHeader throws on empty string",
  );
  await assertRejects(
    () => jose.decodeJwt(""),
    "decodeJwt throws on empty string",
  );
}

// ---- Test 14: Decode malformed base64 ----
console.log("\n14. Decode malformed base64");
{
  await assertRejects(
    () => jose.decodeProtectedHeader("a.b.c"),
    "decodeProtectedHeader throws on malformed token",
  );
  await assertRejects(
    () => jose.decodeJwt("a.b.c"),
    "decodeJwt throws on malformed token",
  );
}

// ---- Test 15: Verify with invalid PEM ----
console.log("\n15. Import invalid PEM");
{
  await assertRejects(
    () => jose.importSPKI("not-a-real-pem", "RS256"),
    "importSPKI throws on invalid PEM",
  );
}

// ---- Test 16: Unicode in payload ----
console.log("\n16. Unicode in payload");
{
  const payload = { message: "Hello 世界 🌍 🎉", emoji: "🚀" };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(ENCODED_SECRET);

  const decoded = jose.decodeJwt(jwt);
  assert(decoded.message === "Hello 世界 🌍 🎉", "Decodes unicode message");
  assert(decoded.emoji === "🚀", "Decodes emoji character");
}

// ---- Test 17: HS256 with exact 32-byte key ----
console.log("\n17. HS256 minimum key length (32 bytes)");
{
  const minKey = new TextEncoder().encode("x".repeat(32));
  assert(minKey.length === 32, "Key is exactly 32 bytes");

  const payload = { sub: "min-key-test" };
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(minKey);

  const { payload: verified } = await jose.jwtVerify(jwt, minKey);
  assert(verified.sub === "min-key-test", "HS256 works with 32-byte key");
}

// ---- Summary ----
console.log(`\n${"=".repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
