"use client";
import AppLayout from "@/components/AppLayout";

const APPS = [
  { name: "Display", color: "#ff6b6b", bg: "linear-gradient(135deg,#ff6b6b,#ee5a24)", icon: "📊" },
  { name: "Top Up", color: "#2ecc71", bg: "linear-gradient(135deg,#2ecc71,#27ae60)", icon: "💳" },
  { name: "Hydraulic", color: "#f39c12", bg: "linear-gradient(135deg,#f39c12,#e67e22)", icon: "💧" },
  { name: "Ex-course", color: "#9b59b6", bg: "linear-gradient(135deg,#9b59b6,#8e44ad)", icon: "📚" },
  { name: "Device Summary", color: "#3498db", bg: "linear-gradient(135deg,#3498db,#2980b9)", icon: "📋" },
  { name: "Device File", color: "#e67e22", bg: "linear-gradient(135deg,#e67e22,#d35400)", icon: "📁" },
  { name: "Device Upgrade Testing Tool", color: "#8e44ad", bg: "linear-gradient(135deg,#8e44ad,#6c3483)", icon: "🔧" },
  { name: "Device Aggregation", color: "#1abc9c", bg: "linear-gradient(135deg,#1abc9c,#16a085)", icon: "🔗" },
];

export default function ApplicationsPage() {
  return (
    <AppLayout>
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 20 }}>
          {APPS.map((app) => (
            <div
              key={app.name}
              className="flex flex-col items-center gap-3 cursor-pointer"
              style={{ padding: "20px 12px", borderRadius: 8, border: "1px solid rgba(37,43,58,0.1)", backgroundColor: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "box-shadow 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)")}
            >
              <div
                className="flex items-center justify-center rounded-xl"
                style={{ width: 60, height: 60, background: app.bg, fontSize: 28 }}
              >
                {app.icon}
              </div>
              <span style={{ fontSize: 12, color: "rgb(81,85,97)", textAlign: "center", lineHeight: "16px" }}>{app.name}</span>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
