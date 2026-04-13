import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function ComparisonPage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Comparison</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Add New Comparison
          </button>
        </div>
        <div style={{ margin: "12px 16px", padding: "8px 12px", backgroundColor: "rgba(4,143,255,0.06)", border: "1px solid rgba(4,143,255,0.2)", borderRadius: 4, fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          Comparison is used to find and help (distributors, customers, and devices) and can be used to compare the website statistics within a specific time range. You must have access to at least two websites to make comparisons. Click to view.
        </div>
        <EmptyState message="No comparison list now. Go to create a new comparison">
          <a href="#" style={{ color: "#048fff", fontSize: 13 }}>Add a New Comparison</a>
        </EmptyState>
      </div>
    </AppLayout>
  );
}
