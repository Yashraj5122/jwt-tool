export type TabId = "decode" | "encode" | "verify";

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

interface TabData {
  id: TabId;
  label: string;
}

const TABS: TabData[] = [
  { id: "decode", label: "Decode" },
  { id: "encode", label: "Encode" },
  { id: "verify", label: "Verify" },
];

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="flex border-b border-white/10">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`relative flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? "text-indigo-300"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          <span>{tab.label}</span>
          {activeTab === tab.id && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-400" />
          )}
        </button>
      ))}
    </div>
  );
}
