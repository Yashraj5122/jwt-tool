import { useState } from "react";
import TabBar, { type TabId } from "./TabBar";
import DecodeTab from "./DecodeTab";
import EncodeTab from "./EncodeTab";
import VerifyTab from "./VerifyTab";

export default function JWTApp() {
  const [activeTab, setActiveTab] = useState<TabId>("decode");

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-950 shadow-2xl">
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="p-4 sm:p-6">
        {activeTab === "decode" && <DecodeTab />}
        {activeTab === "encode" && <EncodeTab />}
        {activeTab === "verify" && <VerifyTab />}
      </div>
    </div>
  );
}
