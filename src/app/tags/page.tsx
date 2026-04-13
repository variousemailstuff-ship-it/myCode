import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function TagsPage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Tag Management</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Add Tag
          </button>
        </div>
        <EmptyState message="No Data Available" />
      </div>
    </AppLayout>
  );
}
