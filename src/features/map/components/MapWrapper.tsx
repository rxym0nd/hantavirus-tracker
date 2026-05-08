"use client";

import dynamic from "next/dynamic";
import { CaseData } from "./Map";

const DynamicMap = dynamic(() => import("./Map"), {
  ssr: false,
  loading: () => (
    <div style={{ height: "100%", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
      <div style={{ color: "var(--accent-red)", fontFamily: "var(--font-mono)", fontSize: "12px", animation: "radar-ping 2s infinite" }}>
        INIT_MAP_SYSTEM...
      </div>
    </div>
  ),
});

export default function MapWrapper({ initialData }: { initialData: CaseData[] }) {
  return <DynamicMap initialData={initialData} />;
}
