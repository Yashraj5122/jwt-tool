import type { SecurityWarning } from "../../lib/security";

interface SecurityBadgeProps {
  warnings: SecurityWarning[];
}

const TYPE_STYLES: Record<string, string> = {
  critical: "border-red-500/20 bg-red-950/30 text-red-300",
  warning: "border-amber-500/20 bg-amber-950/30 text-amber-300",
  info: "border-blue-500/20 bg-blue-950/30 text-blue-300",
};

function CriticalIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 9v4M12 17h.01" />
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  critical: <CriticalIcon />,
  warning: <WarningIcon />,
  info: <InfoIcon />,
};

export default function SecurityBadge({ warnings }: SecurityBadgeProps) {
  if (warnings.length === 0) {
    return (
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-300">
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
          <span className="mt-0.5 shrink-0">{TYPE_ICONS[w.type]}</span>
          <span>{w.message}</span>
        </div>
      ))}
    </div>
  );
}
