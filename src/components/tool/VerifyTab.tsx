import { useState } from "react";
import TokenInput from "./TokenInput";
import { verifyJwt } from "../../lib/jwt";

export default function VerifyTab() {
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [result, setResult] = useState<{
    valid: boolean;
    payload?: Record<string, unknown>;
    error?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!token.trim()) return;
    setLoading(true);
    try {
      const res = await verifyJwt(token.trim(), secret);
      setResult(res);
    } catch (e) {
      setResult({
        valid: false,
        error: e instanceof Error ? e.message : "Verification failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <TokenInput
        value={token}
        onChange={setToken}
        placeholder="Paste the JWT token to verify..."
      />

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
          Secret / Public Key
        </label>
        <textarea
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 font-mono text-sm text-gray-100 outline-none placeholder:text-gray-600 focus:border-indigo-500"
          rows={3}
          placeholder="Enter HMAC secret or PEM public key..."
        />
      </div>

      <button
        onClick={handleVerify}
        disabled={!token.trim() || loading}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Verifying..." : "Verify Signature"}
      </button>

      {result && (
        <div
          className={`rounded-lg border p-4 ${
            result.valid
              ? "border-emerald-500/20 bg-emerald-950/20"
              : "border-red-500/20 bg-red-950/20"
          }`}
        >
          <div className="mb-2 flex items-center gap-2">
            {result.valid ? (
              <svg aria-hidden="true" className="h-5 w-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="h-5 w-5 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            )}
            <span
              className={`text-lg font-bold ${
                result.valid ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {result.valid ? "Signature Valid" : "Signature Invalid"}
            </span>
          </div>
          {result.error && (
            <p className="text-sm text-red-300">{result.error}</p>
          )}
          {result.payload && (
            <pre className="mt-3 overflow-x-auto rounded-lg bg-white/[0.04] p-3 font-mono text-sm text-gray-300">
              {JSON.stringify(result.payload, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
