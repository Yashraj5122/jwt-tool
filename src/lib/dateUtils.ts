export function formatTimestamp(seconds: number): string {
  const date = new Date(seconds * 1000);
  return date.toUTCString();
}

export function getExpiryStatus(exp: number): {
  expired: boolean;
  remaining: string;
  label: string;
  color: "green" | "amber" | "red";
} {
  const now = Math.floor(Date.now() / 1000);
  const diff = exp - now;

  if (diff <= 0) {
    const ago = formatDuration(Math.abs(diff));
    return { expired: true, remaining: `Expired ${ago} ago`, label: "Expired", color: "red" };
  }

  if (diff < 3600) {
    return {
      expired: false,
      remaining: `Expires in ${formatDuration(diff)}`,
      label: "Expiring soon",
      color: "amber",
    };
  }

  return {
    expired: false,
    remaining: `Expires in ${formatDuration(diff)}`,
    label: "Valid",
    color: "green",
  };
}

export function getRelativeTime(seconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - seconds;

  if (diff < 0) {
    return `in ${formatDuration(Math.abs(diff))}`;
  }
  return `${formatDuration(diff)} ago`;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`;
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  return `${d}d ${h}h`;
}
