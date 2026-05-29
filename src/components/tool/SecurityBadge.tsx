import type { SecurityWarning } from "../../lib/security";

interface SecurityBadgeProps {
  warnings: SecurityWarning[];
}

const TYPE_STYLES: Record<string, string> = {
  critical: "border-red-800/50 bg-red-950/50 text-red-300",
  warning: "border-amber-800/50 bg-amber-950/50 text-amber-300",
  info: "border-blue-800/50 bg-blue-950/50 text-blue-300",
};

const TYPE_ICONS: Record<string, string> = {
  critical: "✕",
  warning: "⚠",
  info: "ℹ",
};

export default function SecurityBadge({ warnings }: SecurityBadgeProps) {
  if (warnings.length === 0) {
    return (
      <div className="rounded-lg border border-emerald-800/50 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-300">
        No security issues detected.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {warnings.map((w, i) => (
        <div
          key={i}
          className={`flex items-start gap-2 rounded-lg border px-4 py-2.5 text-sm ${TYPE_STYLES[w.type]}`}
        >
          <span className="mt-0.5 shrink-0 font-mono text-xs">{TYPE_ICONS[w.type]}</span>
          <span>{w.message}</span>
        </div>
      ))}
    </div>
  );
}
