"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// ── Mock alert data ────────────────────────────────────────────────
type Importance = "Notice" | "Warning" | "Failure";
type AlertStatus = "Open" | "Closed";

interface Alert {
  id: string;
  importance: Importance;
  deviceName: string;
  alertType: string;
  description: string;
  startTime: string;
  endTime: string | null;
  duration: string;
  status: AlertStatus;
}

const ALERTS: Alert[] = [
  {
    id: "1", importance: "Warning", deviceName: "Inverter 300004301216100030",
    alertType: "No Production", description: "Device has not produced energy for more than 24 hours.",
    startTime: "2026/04/12 20:00:00", endTime: null, duration: "5h 23m",
    status: "Open",
  },
  {
    id: "2", importance: "Notice", deviceName: "Logger 2502175212",
    alertType: "Communication Lost", description: "No data received from logger in the last 15 minutes.",
    startTime: "2026/04/12 01:00:00", endTime: "2026/04/12 01:23:00", duration: "23m",
    status: "Closed",
  },
  {
    id: "3", importance: "Failure", deviceName: "Inverter 30000938122B100112",
    alertType: "Grid Fault", description: "Grid voltage out of range. Inverter disconnected from grid.",
    startTime: "2026/04/11 14:35:00", endTime: "2026/04/11 15:02:00", duration: "27m",
    status: "Closed",
  },
];

const IMPORTANCE_COLORS: Record<Importance, { bg: string; text: string; dot: string }> = {
  Notice:  { bg: "rgba(24,144,255,0.1)",  text: "#1890ff", dot: "#1890ff" },
  Warning: { bg: "rgba(250,140,0,0.1)",   text: "rgb(250,140,0)", dot: "rgb(250,140,0)" },
  Failure: { bg: "rgba(255,77,79,0.1)",   text: "rgb(255,77,79)", dot: "rgb(255,77,79)" },
};

// ── Shared sidebar used by plant sub-pages ─────────────────────────
function PlantSidebar({ activeItem }: { activeItem: string }) {
  const router = useRouter();
  const [expandedNav, setExpandedNav] = useState<Set<string>>(new Set());

  const sideNavItems = ["Dashboard", "Devices", "Alerts", "About", "Authorizations", "O&MBusiness"] as const;
  const subItems: Record<string, { label: string; path?: string }[]> = {
    "About": [
      { label: "Plant Info", path: "/plants/1/about/plant-info" },
      { label: "Photo", path: "/plants/1/about/photo" },
    ],
    "O&MBusiness": [
      { label: "Work Order", path: "/plants/1/om/work-order" },
      { label: "Plan", path: "/plants/1/om/plan" },
      { label: "Maintenance Record", path: "/plants/1/om/maintenance" },
    ],
  };
  const toggleExpand = (item: string) => {
    setExpandedNav(prev => { const n = new Set(prev); n.has(item) ? n.delete(item) : n.add(item); return n; });
  };

  return (
    <div style={{ width: 120, flexShrink: 0, backgroundColor: "#fff", borderRight: "1px solid rgba(37,43,58,0.08)", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", width: "100%", height: 80, cursor: "pointer", flexShrink: 0 }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#1a3a5c,#2d6a8f)" }} />
        <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.8)" }}>Upload Cover</div>
      </div>
      <div style={{ padding: "6px 10px", fontSize: 11, color: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
        Capacity: 300 kWp
      </div>
      {sideNavItems.map(item => {
        const hasChildren = item in subItems;
        const isExpanded = expandedNav.has(item);
        const isActive = activeItem === item;
        return (
          <div key={item}>
            <button
              onClick={() => {
                if (item === "Dashboard") { router.push("/plants/1"); return; }
                if (item === "Devices") { router.push("/plants/1/devices"); return; }
                if (item === "Alerts") return;
                if (hasChildren) { toggleExpand(item); return; }
              }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 12px",
                background: "none", border: "none", cursor: "pointer", fontSize: 12,
                color: isActive ? "#048fff" : "rgba(0,0,0,0.65)",
                borderLeft: isActive ? "3px solid #048fff" : "3px solid transparent",
                fontWeight: isActive ? 500 : 400, textAlign: "left",
              }}
            >
              {item}
              {hasChildren && (
                <span style={{ fontSize: 9, marginLeft: "auto", display: "inline-block", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▾</span>
              )}
            </button>
            {hasChildren && isExpanded && (
              <div style={{ backgroundColor: "#f8f9fb" }}>
                {subItems[item].map(sub => (
                  <button
                    key={sub.label}
                    onClick={() => sub.path && router.push(sub.path)}
                    style={{
                      width: "100%", display: "block", padding: "7px 12px 7px 20px",
                      background: "none", border: "none", cursor: "pointer",
                      fontSize: 11, color: "rgba(0,0,0,0.55)", textAlign: "left",
                      borderLeft: "3px solid transparent",
                    }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────
export default function PlantAlertsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"All" | "Open" | "Closed">("All");
  const [importanceFilter, setImportanceFilter] = useState<Set<Importance>>(new Set());
  const [filterOpen, setFilterOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = ALERTS.filter(a => {
    if (activeTab === "Open" && a.status !== "Open") return false;
    if (activeTab === "Closed" && a.status !== "Closed") return false;
    if (importanceFilter.size > 0 && !importanceFilter.has(a.importance)) return false;
    return true;
  });

  const toggleImportance = (imp: Importance) => {
    setImportanceFilter(prev => {
      const n = new Set(prev);
      n.has(imp) ? n.delete(imp) : n.add(imp);
      return n;
    });
  };

  const tdStyle = (id: string): React.CSSProperties => ({
    padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)",
    borderBottom: "1px solid rgba(37,43,58,0.06)", whiteSpace: "nowrap",
    backgroundColor: hoveredId === id ? "rgb(246,247,249)" : "#fff",
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f5f6f8", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif", fontSize: 12, color: "rgb(81,85,97)" }}>

      <PlantSidebar activeItem="Alerts" />

      {/* ── Main content ── */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>

        {/* Top bar */}
        <div style={{ backgroundColor: "#fff", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "0 16px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => router.push("/plants")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>
              ← Back to Plant list
            </button>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Alerts</span>
          </div>
          <button style={{ height: 28, padding: "0 14px", border: "none", borderRadius: 4, background: "#048fff", color: "#fff", fontSize: 12, cursor: "pointer" }}>
            Alert Notification Settings
          </button>
        </div>

        {/* Tabs + filter bar */}
        <div style={{ backgroundColor: "#fff", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "0 16px", display: "flex", alignItems: "center", gap: 8, height: 44 }}>
          {(["All", "Open", "Closed"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                height: 28, padding: "0 14px", borderRadius: 4, fontSize: 12, cursor: "pointer",
                border: `1px solid ${activeTab === tab ? "#048fff" : "rgba(37,43,58,0.15)"}`,
                backgroundColor: activeTab === tab ? "#048fff" : "transparent",
                color: activeTab === tab ? "#fff" : "rgba(0,0,0,0.65)",
              }}
            >
              {tab}
            </button>
          ))}

          {/* Importance filter */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setFilterOpen(o => !o)}
              style={{
                height: 28, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4,
                background: importanceFilter.size > 0 ? "rgba(4,143,255,0.08)" : "#fff",
                fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)",
                display: "flex", alignItems: "center", gap: 4,
              }}
            >
              Importance {importanceFilter.size > 0 && <span style={{ color: "#048fff" }}>({importanceFilter.size})</span>} <span style={{ fontSize: 10 }}>▾</span>
            </button>
            {filterOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 100,
                backgroundColor: "#fff", borderRadius: 4, padding: "8px 0",
                boxShadow: "0 4px 16px rgba(0,0,0,0.12)", border: "1px solid rgba(37,43,58,0.1)",
                minWidth: 140,
              }}>
                {(["Notice", "Warning", "Failure"] as Importance[]).map(imp => (
                  <label key={imp} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={importanceFilter.has(imp)}
                      onChange={() => toggleImportance(imp)}
                      style={{ accentColor: "#048fff" }}
                    />
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: IMPORTANCE_COLORS[imp].dot, display: "inline-block" }} />
                      <span style={{ color: IMPORTANCE_COLORS[imp].text }}>{imp}</span>
                    </span>
                  </label>
                ))}
                <div style={{ borderTop: "1px solid rgba(37,43,58,0.08)", marginTop: 4, padding: "6px 14px" }}>
                  <button onClick={() => { setImportanceFilter(new Set()); setFilterOpen(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "rgba(0,0,0,0.45)" }}>Clear</button>
                </div>
              </div>
            )}
          </div>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <button style={{ height: 28, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>Export</button>
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, backgroundColor: "#fff", overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 900 }}>
            <thead>
              <tr>
                {["Importance", "Device", "Alert Type", "Description", "Start Time", "End Time", "Duration", "Status"].map(col => (
                  <th key={col} style={{
                    padding: "10px 12px", fontSize: 12, fontWeight: 500, color: "rgba(0,0,0,0.65)",
                    textAlign: "left", borderBottom: "1px solid rgba(37,43,58,0.1)",
                    backgroundColor: "#fafafa", whiteSpace: "nowrap",
                  }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "60px 0", color: "rgba(0,0,0,0.35)", fontSize: 13 }}>
                    No Data Available
                  </td>
                </tr>
              ) : filtered.map(a => {
                const ic = IMPORTANCE_COLORS[a.importance];
                return (
                  <tr
                    key={a.id}
                    onMouseEnter={() => setHoveredId(a.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <td style={tdStyle(a.id)}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "2px 8px", borderRadius: 10,
                        backgroundColor: ic.bg, color: ic.text, fontSize: 11,
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: ic.dot, display: "inline-block" }} />
                        {a.importance}
                      </span>
                    </td>
                    <td style={{ ...tdStyle(a.id), color: "#048fff", cursor: "pointer" }}>{a.deviceName}</td>
                    <td style={tdStyle(a.id)}>{a.alertType}</td>
                    <td style={{ ...tdStyle(a.id), maxWidth: 300, whiteSpace: "normal", lineHeight: 1.5 }}>{a.description}</td>
                    <td style={tdStyle(a.id)}>{a.startTime}</td>
                    <td style={{ ...tdStyle(a.id), color: a.endTime ? undefined : "rgba(0,0,0,0.35)" }}>{a.endTime ?? "--"}</td>
                    <td style={tdStyle(a.id)}>{a.duration}</td>
                    <td style={tdStyle(a.id)}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "2px 8px", borderRadius: 10, fontSize: 11,
                        backgroundColor: a.status === "Open" ? "rgba(250,140,0,0.1)" : "rgba(0,0,0,0.04)",
                        color: a.status === "Open" ? "rgb(250,140,0)" : "rgba(0,0,0,0.45)",
                      }}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "8px 16px", borderTop: "1px solid rgba(37,43,58,0.08)", backgroundColor: "#fff", gap: 8, fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          <span style={{ width: 24, height: 24, display: "inline-flex", alignItems: "center", justifyContent: "center", backgroundColor: "#048fff", color: "#fff", borderRadius: 4 }}>1</span>
          <div style={{ display: "flex", alignItems: "center", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, height: 24 }}>
            <span style={{ padding: "0 8px" }}>20/page</span>
            <div style={{ display: "flex", flexDirection: "column", borderLeft: "1px solid rgba(37,43,58,0.1)", padding: "0 4px" }}>
              <span style={{ fontSize: 8, cursor: "pointer" }}>▲</span>
              <span style={{ fontSize: 8, cursor: "pointer" }}>▼</span>
            </div>
          </div>
          <span>Total <b>{filtered.length}</b></span>
        </div>
      </div>
    </div>
  );
}
