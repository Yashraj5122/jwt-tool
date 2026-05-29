export type TabId = "decode" | "encode" | "verify";

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "decode", label: "Decode", icon: "🔓" },
  { id: "encode", label: "Encode", icon: "🔐" },
  { id: "verify", label: "Verify", icon: "✅" },
];

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="flex border-b border-gray-800">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? "border-b-2 border-indigo-400 text-indigo-300"
              : "border-b-2 border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
