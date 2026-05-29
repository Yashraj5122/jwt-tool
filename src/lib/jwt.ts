import * as jose from "jose";

export interface DecodeResult {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

export interface VerifyResult {
  valid: boolean;
  payload?: Record<string, unknown>;
  error?: string;
}

const ALGORITHM_CLASSES: Record<string, string> = {
  HS256: "symmetric",
  HS384: "symmetric",
  HS512: "symmetric",
  RS256: "asymmetric",
  RS384: "asymmetric",
  RS512: "asymmetric",
  ES256: "asymmetric",
  ES384: "asymmetric",
  ES512: "asymmetric",
  EdDSA: "asymmetric",
};

export function isSymmetric(alg: string): boolean {
  return ALGORITHM_CLASSES[alg] === "symmetric";
}

export function decodeJwt(token: string): DecodeResult {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid JWT format. Expected a 3-part token (header.payload.signature).");
  }

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = jose.decodeProtectedHeader(token) as Record<string, unknown>;
  } catch {
    throw new Error("Failed to decode JWT header. Invalid Base64URL encoding.");
  }

  try {
    payload = jose.decodeJwt(token) as Record<string, unknown>;
  } catch {
    throw new Error("Failed to decode JWT payload. Invalid Base64URL encoding.");
  }

  return { header, payload, signature: parts[2] };
}

export async function encodeJwt(
  payload: Record<string, unknown>,
  secretOrKey: string,
  algorithm: string,
  headerExtra?: Record<string, unknown>,
): Promise<string> {
  const jwt = new jose.SignJWT(payload).setProtectedHeader({
    ...(headerExtra || {}),
    alg: algorithm,
    typ: "JWT",
  });

  if (isSymmetric(algorithm)) {
    const key = new TextEncoder().encode(secretOrKey);
    return await jwt.sign(key);
  }

  const key = await jose.importPKCS8(secretOrKey, algorithm);
  return await jwt.sign(key);
}

export async function verifyJwt(
  token: string,
  secretOrKey: string,
): Promise<VerifyResult> {
  try {
    const parts = token.trim().split(".");
    if (parts.length !== 3) {
      return { valid: false, error: "Invalid JWT format. Expected a 3-part token." };
    }

    const header = jose.decodeProtectedHeader(token);
    const alg = header.alg as string;

    if (alg === "none") {
      return { valid: false, error: "Token uses 'alg: none' — signature is not verified." };
    }

    let key: jose.CryptoKey | Uint8Array;
    if (isSymmetric(alg)) {
      key = new TextEncoder().encode(secretOrKey);
    } else {
      try {
        key = await jose.importSPKI(secretOrKey, alg);
      } catch {
        key = await jose.importPKCS8(secretOrKey, alg);
      }
    }

    const { payload } = await jose.jwtVerify(token, key, {
      algorithms: undefined,
    });

    return { valid: true, payload: payload as Record<string, unknown> };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown verification error";
    if (message.includes("signature") || message.includes("invalid")) {
      return { valid: false, error: "Signature verification failed. Token may be tampered." };
    }
    if (message.includes("expired") || message.includes("exp")) {
      return { valid: false, error: "Token has expired." };
    }
    return { valid: false, error: message };
  }
}
