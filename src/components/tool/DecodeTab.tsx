import { useState, useMemo } from "react";
import TokenInput from "./TokenInput";
import TokenDisplay from "./TokenDisplay";
import SecurityBadge from "./SecurityBadge";
import { decodeJwt } from "../../lib/jwt";
import { analyzeToken } from "../../lib/security";

export default function DecodeTab() {
  const [token, setToken] = useState("");

  const result = useMemo(() => {
    if (!token.trim()) return null;
    try {
      const decoded = decodeJwt(token);
      const warnings = analyzeToken(decoded.header, decoded.payload);
      return { ...decoded, warnings };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Failed to decode token" };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <TokenInput value={token} onChange={setToken} />

      {result && "error" in result ? (
        <div className="rounded-lg border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-300">
          {result.error}
        </div>
      ) : result ? (
        <>
          <SecurityBadge warnings={result.warnings} />
          <TokenDisplay
            header={result.header}
            payload={result.payload}
            signature={result.signature}
            rawToken={token.trim()}
          />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-white/10 px-4 py-8 text-center text-sm text-gray-500">
          Paste a JWT token above to decode it
        </div>
      )}
    </div>
  );
}
