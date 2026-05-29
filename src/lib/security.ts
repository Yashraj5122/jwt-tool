export interface SecurityWarning {
  type: "critical" | "warning" | "info";
  message: string;
}

const SENSITIVE_CLAIMS = ["password", "secret", "token", "key", "credential", "api_key", "apikey"];

export function analyzeToken(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
): SecurityWarning[] {
  const warnings: SecurityWarning[] = [];
  const alg = (header.alg as string) || "";

  if (alg === "none") {
    warnings.push({
      type: "critical",
      message: "Algorithm is 'none'. This token has no signature verification. Never accept this in production.",
    });
  }

  if (alg.startsWith("HS") && (header.kid || header.jku)) {
    warnings.push({
      type: "warning",
      message: "Token uses a symmetric algorithm (HS*) with a key identifier (kid). This can be exploited if the verifier trusts the kid from an untrusted source.",
    });
  }

  const exp = payload.exp as number | undefined;
  if (exp === undefined) {
    warnings.push({
      type: "warning",
      message: "Token is missing the 'exp' (expiration) claim. Consider adding an expiration time.",
    });
  } else if (typeof exp === "number") {
    const now = Math.floor(Date.now() / 1000);
    if (exp < now) {
      warnings.push({
        type: "critical",
        message: "Token has expired.",
      });
    }
  }

  if (payload.iat === undefined) {
    warnings.push({
      type: "info",
      message: "Token is missing the 'iat' (issued at) claim.",
    });
  }

  const sensitiveFound = Object.keys(payload).filter((k) =>
    SENSITIVE_CLAIMS.some((s) => k.toLowerCase().includes(s)),
  );
  if (sensitiveFound.length > 0) {
    warnings.push({
      type: "warning",
      message: `Payload may contain sensitive data: ${sensitiveFound.join(", ")}. JWTs are encoded, not encrypted.`,
    });
  }

  return warnings;
}

export function checkSecretStrength(secret: string): SecurityWarning | null {
  if (secret.length < 16) {
    return {
      type: "critical",
      message: `Secret is too short (${secret.length} chars). Use at least 32 characters for HMAC.`,
    };
  }
  if (secret.length < 32) {
    return {
      type: "warning",
      message: `Secret is moderate length (${secret.length} chars). Recommended: 32+ characters.`,
    };
  }
  return null;
}
