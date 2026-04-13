"use client";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function ReportPage() {
  const [tab, setTab] = useState("list");

  return (
    <AppLayout>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Report</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Manual Create Report
          </button>
        </div>

        {/* Info banner */}
        <div style={{ margin: "12px 16px", padding: "8px 12px", backgroundColor: "rgba(4,143,255,0.06)", border: "1px solid rgba(4,143,255,0.2)", borderRadius: 4, fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          You can create a new report manually, and it will be automatically generated based on the template. It is recommended to use the automated tasks for automatic generation of reports at intervals. Once created, reports cannot be deleted.
        </div>

        {/* Sub tabs */}
        <div className="flex gap-0 px-4" style={{ borderBottom: "1px solid rgba(37,43,58,0.1)" }}>
          {["Report List", "Report Template", "Automated Tasks"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: "8px 16px", fontSize: 13, border: "none", background: "none", cursor: "pointer", borderBottom: tab === t ? "2px solid #048fff" : "2px solid transparent", color: tab === t ? "#048fff" : "rgba(0,0,0,0.65)", marginBottom: -1 }}>
              {t}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 px-4 py-2" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", fontSize: 12 }}>
          <span style={{ color: "rgba(0,0,0,0.55)" }}>Report Template</span>
          <select style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, fontSize: 12, color: "rgb(81,85,97)" }}>
            <option>All ▾</option>
          </select>
        </div>

        {/* Table headers */}
        <div style={{ margin: "0 16px 0", border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, overflow: "hidden" }}>
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "rgb(240,241,245)" }}>
                {["Report Name", "Report Template", "Report Type", "Creation Time", "Creation Method", "Operation"].map(col => (
                  <th key={col} style={{ padding: "10px 12px", textAlign: "left", fontSize: 12, fontWeight: 500, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.1)" }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
        <EmptyState message="No Data Available" />
      </div>
    </AppLayout>
  );
}
