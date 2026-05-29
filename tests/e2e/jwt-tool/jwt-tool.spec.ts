import { test, expect } from "@playwright/test";
import { JwtToolPage } from "./jwt-tool-page";
import * as jose from "jose";

const SECRET = "my-very-long-secret-key-that-is-at-least-32-chars!!";
const ENCODED_SECRET = new TextEncoder().encode(SECRET);

let VERIFIABLE_TOKEN: string;
let TOKEN_PAYLOAD: Record<string, unknown>;

test.beforeAll(async () => {
  TOKEN_PAYLOAD = {
    sub: "1234567890",
    name: "John Doe",
    role: "admin",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400,
  };
  VERIFIABLE_TOKEN = await new jose.SignJWT(TOKEN_PAYLOAD)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .sign(ENCODED_SECRET);
});

test.describe("JWT Tool — Smoke", () => {
  test.beforeEach(async ({ page }) => {
    const jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("page loads with title and tabs @smoke", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "JWT Decoder & Encoder" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Decode" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Encode" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Verify" })).toBeVisible();
  });
});

test.describe("JWT Tool — Decode", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("decode a valid JWT shows header, payload, signature", async ({ page }) => {
    await jwtPage.decodeToken(VERIFIABLE_TOKEN);

    await expect(page.getByText("John Doe")).toBeVisible();
    await expect(page.getByText("admin")).toBeVisible();
    await expect(page.locator("pre")).toHaveCount(3);
  });

  test("decode invalid input shows error", async ({ page }) => {
    await jwtPage.decodeToken("not-a-jwt");

    await expect(page.getByText(/Invalid JWT format/i)).toBeVisible();
  });
});

test.describe("JWT Tool — Encode", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
    await jwtPage.goToEncode();
  });

  test("encode tab lets you sign a JWT", async () => {
    await jwtPage.setSecret(SECRET);
    await jwtPage.signJwt();

    const token = await jwtPage.getSignedToken();
    expect(token.split(".").length).toBe(3);
  });
});

test.describe("JWT Tool — Verify", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
    await jwtPage.goToVerify();
  });

  test("verify valid token shows success @smoke", async () => {
    await jwtPage.verifyToken(VERIFIABLE_TOKEN, SECRET);

    expect(await jwtPage.getVerificationResult()).toBe("valid");
  });

  test("verify with wrong secret shows invalid", async () => {
    const wrongSecret = "this-is-the-wrong-secret-key-that-wont-work!!";
    await jwtPage.verifyToken(VERIFIABLE_TOKEN, wrongSecret);

    expect(await jwtPage.getVerificationResult()).toBe("invalid");
  });
});

test.describe("JWT Tool — Round-trip", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("encode then decode round-trip", async ({ page }) => {
    await jwtPage.goToEncode();
    await jwtPage.setSecret(SECRET);
    await jwtPage.signJwt();

    const token = await jwtPage.getSignedToken();

    await jwtPage.goToDecode();
    await jwtPage.decodeToken(token);

    await expect(page.getByText("John Doe")).toBeVisible();
  });
});

test.describe("JWT Tool — Security", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("decode expired token shows security warning @smoke", async () => {
    const expiredPayload = {
      sub: "1234567890",
      name: "John Doe",
      exp: Math.floor(Date.now() / 1000) - 3600,
    };
    const expiredToken = await jwtPage.generateToken(expiredPayload, SECRET);

    await jwtPage.decodeToken(expiredToken);

    await expect(jwtPage.page.getByText("Token has expired.")).toBeVisible();
  });
});

test.describe("JWT Tool — Copy", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("copy button copies header content", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const token = await jwtPage.generateToken(
      { sub: "1234567890", name: "John Doe" },
      SECRET,
    );
    await jwtPage.decodeToken(token);
    await jwtPage.clickHeaderCopy();
    await expect(jwtPage.page.getByText("Copied")).toBeVisible();

    const copiedText = await jwtPage.page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(JSON.parse(copiedText)).toMatchObject({ alg: "HS256", typ: "JWT" });
  });
});

test.describe("JWT Tool — Navigation", () => {
  let jwtPage: JwtToolPage;

  test.beforeEach(async ({ page }) => {
    jwtPage = new JwtToolPage(page);
    await jwtPage.goto();
  });

  test("tab switching preserves state @smoke", async ({ page }) => {
    await jwtPage.decodeToken(VERIFIABLE_TOKEN);
    await expect(page.getByText("John Doe")).toBeVisible();

    await jwtPage.goToEncode();
    await expect(jwtPage.signButton).toBeVisible();

    await jwtPage.goToDecode();
    await expect(page.getByRole("button", { name: "Decode" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "JWT Decoder & Encoder" })).toBeVisible();

    await jwtPage.decodeToken(VERIFIABLE_TOKEN);
    await expect(page.getByText("John Doe")).toBeVisible();
  });
});
