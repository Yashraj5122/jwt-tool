import { useState } from "react";
import JsonEditor from "../ui/JsonEditor";
import CopyButton from "../ui/CopyButton";
import { encodeJwt, isSymmetric } from "../../lib/jwt";

const ALGORITHMS = [
  { value: "HS256", label: "HS256" },
  { value: "HS384", label: "HS384" },
  { value: "HS512", label: "HS512" },
  { value: "RS256", label: "RS256" },
  { value: "RS384", label: "RS384" },
  { value: "RS512", label: "RS512" },
  { value: "ES256", label: "ES256" },
  { value: "ES384", label: "ES384" },
  { value: "ES512", label: "ES512" },
];

const DEFAULT_HEADER = JSON.stringify({ typ: "JWT" }, null, 2);
const DEFAULT_PAYLOAD = JSON.stringify(
  {
    sub: "1234567890",
    name: "John Doe",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400,
  },
  null,
  2,
);

export default function EncodeTab() {
  const [headerStr, setHeaderStr] = useState(DEFAULT_HEADER);
  const [payloadStr, setPayloadStr] = useState(DEFAULT_PAYLOAD);
  const [algorithm, setAlgorithm] = useState("HS256");
  const [secret, setSecret] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [headerValid, setHeaderValid] = useState(true);
  const [payloadValid, setPayloadValid] = useState(true);

  const handleEncode = async () => {
    setError(null);
    setOutput("");

    if (!headerValid || !payloadValid) {
      setError("Fix JSON errors before signing.");
      return;
    }

    if (isSymmetric(algorithm) && !secret.trim()) {
      setError("Enter a secret key for HMAC signing.");
      return;
    }

    if (!isSymmetric(algorithm) && !secret.trim()) {
      setError("Enter your private key (PKCS#8 PEM) for asymmetric signing.");
      return;
    }

    setLoading(true);
    try {
      const payload = JSON.parse(payloadStr);
      let header = JSON.parse(headerStr);
      const token = await encodeJwt(payload, secret, algorithm, header);
      setOutput(token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to sign token");
    } finally {
      setLoading(false);
    }
  };

  const canEncode = headerValid && payloadValid;

  return (
    <div className="space-y-4">
      <JsonEditor
        value={headerStr}
        onChange={(val, valid) => {
          setHeaderStr(val);
          setHeaderValid(valid);
        }}
        label="Header"
        color="rose"
        minHeight="80px"
      />

      <JsonEditor
        value={payloadStr}
        onChange={(val, valid) => {
          setPayloadStr(val);
          setPayloadValid(valid);
        }}
        label="Payload"
        color="indigo"
        minHeight="120px"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Algorithm
          </label>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            className="w-full rounded-lg border border-gray-700/50 bg-gray-900/50 px-3 py-2.5 font-mono text-sm text-gray-100 outline-none focus:border-indigo-500"
          >
            {ALGORITHMS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            {isSymmetric(algorithm) ? "Secret Key" : "Private Key (PEM)"}
          </label>
          <input
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="w-full rounded-lg border border-gray-700/50 bg-gray-900/50 px-3 py-2.5 font-mono text-sm text-gray-100 outline-none placeholder:text-gray-600 focus:border-indigo-500"
            placeholder={
              isSymmetric(algorithm)
                ? "Enter HMAC secret..."
                : "Paste PKCS#8 private key..."
            }
          />
        </div>
      </div>

      <button
        onClick={handleEncode}
        disabled={!canEncode || loading}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Signing..." : "Sign JWT"}
      </button>

      {error && (
        <div className="rounded-lg border border-red-800/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Signed JWT
            </span>
            <CopyButton text={output} label="Copy Token" />
          </div>
          <div className="overflow-x-auto rounded-lg border border-emerald-800/50 bg-gray-900/50 p-4">
            <code className="break-all font-mono text-sm text-emerald-200">{output}</code>
          </div>
        </div>
      )}
    </div>
  );
}
