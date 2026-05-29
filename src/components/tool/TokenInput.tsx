interface TokenInputProps {
  value: string;
  onChange: (token: string) => void;
  placeholder?: string;
}

export default function TokenInput({
  value,
  onChange,
  placeholder = "Paste your JWT token here...",
}: TokenInputProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] transition-colors focus-within:border-indigo-500">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="w-full resize-y rounded-lg bg-transparent p-4 font-mono text-sm text-gray-100 outline-none placeholder:text-gray-600"
        rows={4}
        placeholder={placeholder}
      />
    </div>
  );
}
