import { useState, useEffect } from "react";

interface JsonEditorProps {
  value: string;
  onChange: (value: string, valid: boolean) => void;
  label: string;
  color: "rose" | "indigo";
  minHeight?: string;
}

const BORDER_COLORS = {
  rose: "border-rose-500/20 focus-within:border-rose-500",
  indigo: "border-indigo-500/20 focus-within:border-indigo-500",
};

const LABEL_COLORS = {
  rose: "text-rose-400",
  indigo: "text-indigo-400",
};

export default function JsonEditor({ value, onChange, label, color, minHeight = "120px" }: JsonEditorProps) {
  const [local, setLocal] = useState(value);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const handleChange = (val: string) => {
    setLocal(val);
    try {
      JSON.parse(val);
      setError(null);
      onChange(val, true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
      onChange(val, false);
    }
  };

  return (
    <div>
      <div className={`mb-1 flex items-center justify-between`}>
        <label className={`text-xs font-semibold uppercase tracking-wider ${LABEL_COLORS[color]}`}>
          {label}
        </label>
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
      <div
        className={`rounded-lg border bg-white/[0.04] p-0 transition-colors ${BORDER_COLORS[color]}`}
      >
        <textarea
          value={local}
          onChange={(e) => handleChange(e.target.value)}
          spellCheck={false}
          className="w-full resize-y rounded-lg bg-transparent p-3 font-mono text-sm text-gray-100 outline-none placeholder:text-gray-600"
          style={{ minHeight }}
          placeholder={`Enter JSON for ${label.toLowerCase()}...`}
        />
      </div>
    </div>
  );
}
