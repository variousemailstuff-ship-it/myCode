import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function PlanPage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Plan</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Add a New Plan
          </button>
        </div>
        <div style={{ padding: "12px 16px", fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          Add a plan to generate work order periodically.
        </div>
        <EmptyState message="No Data Available" />
        <div className="flex items-center justify-end gap-2 px-4" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>‹</span>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>›</span>
          <span>Total 0</span>
        </div>
      </div>
    </AppLayout>
  );
}
