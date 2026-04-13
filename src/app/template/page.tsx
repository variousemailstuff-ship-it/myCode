import AppLayout from "@/components/AppLayout";

export default function TemplatePage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Template</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Add a New Template
          </button>
        </div>

        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <svg width="100" height="80" viewBox="0 0 100 80" fill="none">
            <rect x="10" y="10" width="80" height="60" rx="4" stroke="rgba(0,0,0,0.15)" strokeWidth="2" fill="rgba(0,0,0,0.03)"/>
            <rect x="20" y="22" width="60" height="8" rx="2" fill="rgba(0,0,0,0.08)"/>
            <rect x="20" y="36" width="40" height="6" rx="2" fill="rgba(0,0,0,0.06)"/>
            <rect x="20" y="48" width="50" height="6" rx="2" fill="rgba(0,0,0,0.06)"/>
          </svg>
          <p style={{ fontSize: 13, color: "rgba(0,0,0,0.45)", textAlign: "center" }}>
            No template, you can create it by adding a new template!
          </p>
          <a href="#" style={{ color: "#048fff", fontSize: 13 }}>Add a New Template</a>
        </div>
      </div>
    </AppLayout>
  );
}
