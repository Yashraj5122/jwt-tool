import { type Page, type Locator } from "@playwright/test";
import { BasePage } from "../base-page";
import * as jose from "jose";

export class JwtToolPage extends BasePage {
  readonly decodeTab: Locator;
  readonly encodeTab: Locator;
  readonly verifyTab: Locator;
  readonly decodeInput: Locator;
  readonly secretInput: Locator;
  readonly signButton: Locator;
  readonly signedToken: Locator;
  readonly verifyTokenInput: Locator;
  readonly verifySecretInput: Locator;
  readonly verifyButton: Locator;

  constructor(page: Page) {
    super(page);

    this.decodeTab = page.getByRole("button", { name: "Decode" });
    this.encodeTab = page.getByRole("button", { name: "Encode" });
    this.verifyTab = page.getByRole("button", { name: "Verify" });

    this.decodeInput = page.getByRole("textbox");
    this.secretInput = page.getByRole("textbox", { name: /secret/i });
    this.signButton = page.getByRole("button", { name: "Sign JWT" });
    this.signedToken = page.locator("code").first();

    this.verifyTokenInput = page.getByRole("textbox").first();
    this.verifySecretInput = page.getByRole("textbox", { name: /secret/i });
    this.verifyButton = page.getByRole("button", { name: "Verify Signature" });
  }

  async goto(): Promise<void> {
    await super.goto("/");
  }

  async goToDecode(): Promise<void> {
    await this.decodeTab.click();
    await this.waitForLoad();
  }

  async goToEncode(): Promise<void> {
    await this.encodeTab.click();
    await this.waitForLoad();
  }

  async goToVerify(): Promise<void> {
    await this.verifyTab.click();
    await this.waitForLoad();
  }

  async decodeToken(token: string): Promise<void> {
    await this.decodeInput.fill(token);
  }

  async getDecodedContent(): Promise<{
    header: string;
    payload: string;
    signature: string;
  }> {
    const panels = this.page.locator("pre");
    return {
      header: (await panels.nth(0).textContent()) || "",
      payload: (await panels.nth(1).textContent()) || "",
      signature: (await panels.nth(2).textContent()) || "",
    };
  }

  async setSecret(secret: string): Promise<void> {
    await this.secretInput.fill(secret);
  }

  async signJwt(): Promise<void> {
    await this.signButton.click();
  }

  async getSignedToken(): Promise<string> {
    return (await this.signedToken.textContent()) || "";
  }

  async verifyToken(token: string, secret: string): Promise<void> {
    await this.verifyTokenInput.fill(token);
    await this.verifySecretInput.fill(secret);
    await this.verifyButton.click();
  }

  async getVerificationResult(): Promise<string> {
    if (await this.page.getByText("Signature Valid").isVisible()) return "valid";
    if (await this.page.getByText("Signature Invalid").isVisible()) return "invalid";
    return "";
  }

  async clickHeaderCopy(): Promise<void> {
    await this.page
      .getByText("Header", { exact: true })
      .locator("../..")
      .getByRole("button", { name: "Copy" })
      .click();
  }

  async generateToken(
    payload: Record<string, unknown>,
    secret: string,
  ): Promise<string> {
    return await new jose.SignJWT(payload)
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .sign(new TextEncoder().encode(secret));
  }
}
