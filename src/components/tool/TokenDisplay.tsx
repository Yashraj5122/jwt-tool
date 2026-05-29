import CopyButton from "../ui/CopyButton";
import { getExpiryStatus, getRelativeTime } from "../../lib/dateUtils";

interface PanelProps {
  title: string;
  color: string;
  content: string;
  copyText: string;
}

const PANEL_BG: Record<string, string> = {
  rose: "bg-rose-900/30 border-rose-800/50",
  indigo: "bg-indigo-900/30 border-indigo-800/50",
  green: "bg-emerald-900/30 border-emerald-800/50",
};

const DOT_COLOR: Record<string, string> = {
  rose: "bg-rose-400",
  indigo: "bg-indigo-400",
  green: "bg-emerald-400",
};

function Panel({ title, color, content, copyText }: PanelProps) {
  const bg = PANEL_BG[color] || "bg-white/10 border-white/20";
  const dot = DOT_COLOR[color] || "bg-gray-400";

  return (
    <div className={`overflow-hidden rounded-lg border ${bg}`}>
      <div className="flex items-center justify-between border-b border-inherit px-4 py-2">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${dot}`} />
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {title}
          </span>
        </div>
        <CopyButton text={copyText} label="Copy" />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-gray-200">
        {formatJson(content)}
      </pre>
    </div>
  );
}

function formatJson(jsonStr: string): string {
  try {
    const parsed = JSON.parse(jsonStr);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return jsonStr;
  }
}

interface DateBadgeProps {
  label: string;
  unixSeconds: number;
}

function DateBadge({ label, unixSeconds }: DateBadgeProps) {
  if (typeof unixSeconds !== "number") return null;

  const status = label === "exp" ? getExpiryStatus(unixSeconds) : null;
  const relative = getRelativeTime(unixSeconds);
  const color = status?.color === "red" ? "text-red-400" : status?.color === "amber" ? "text-amber-400" : "text-gray-400";

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}:</span>
      <span className={`text-xs ${color}`}>{relative}</span>
    </div>
  );
}

interface TokenDisplayProps {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  rawToken: string;
}

const DATE_CLAIMS = ["exp", "iat", "nbf", "auth_time"];

export default function TokenDisplay({ header, payload, signature, rawToken }: TokenDisplayProps) {
  const dateBadges = Object.entries(payload)
    .filter(([key]) => DATE_CLAIMS.includes(key))
    .map(([key, val]) => ({ key, val: val as number }));

  return (
    <div className="space-y-3">
      <Panel
        title="Header"
        color="rose"
        content={JSON.stringify(header, null, 2)}
        copyText={JSON.stringify(header)}
      />
      <Panel
        title="Payload"
        color="indigo"
        content={JSON.stringify(payload, null, 2)}
        copyText={JSON.stringify(payload)}
      />
      {dateBadges.length > 0 && (
        <div className="flex flex-wrap gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2">
          {dateBadges.map(({ key, val }) => (
            <DateBadge key={key} label={key} unixSeconds={val} />
          ))}
        </div>
      )}
      <Panel
        title="Signature"
        color="green"
        content={signature}
        copyText={signature}
      />
      <div className="flex justify-end">
        <CopyButton text={rawToken} label="Copy Full Token" />
      </div>
    </div>
  );
}
