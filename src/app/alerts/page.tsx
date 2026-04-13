"use client";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function AlertsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const tabs = [
    { key: "all", label: "All" },
    { key: "open", label: "Open" },
    { key: "close", label: "Close" },
  ];

  return (
    <AppLayout>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Alerts</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Alert Notification Settings
          </button>
        </div>

        {/* Filter tabs + search */}
        <div className="flex items-center gap-2 px-4" style={{ height: 44, borderBottom: "1px solid rgba(37,43,58,0.08)" }}>
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{ height: 28, padding: "0 14px", borderRadius: 4, border: `1px solid ${activeTab === tab.key ? "#048fff" : "rgba(37,43,58,0.15)"}`, backgroundColor: activeTab === tab.key ? "#048fff" : "transparent", color: activeTab === tab.key ? "#fff" : "rgba(0,0,0,0.65)", fontSize: 12, cursor: "pointer" }}>
              {tab.label}
            </button>
          ))}
          <button style={{ height: 28, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>
            Filter ▾
          </button>
        </div>

        <EmptyState message="No Data Available" />
      </div>
    </AppLayout>
  );
}
