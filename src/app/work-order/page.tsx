"use client";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import EmptyState from "@/components/EmptyState";

export default function WorkOrderPage() {
  const [statusFilter] = useState("all");

  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Work Order</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Submit Work Order
          </button>
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-4 px-4" style={{ height: 44, borderBottom: "1px solid rgba(37,43,58,0.08)", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span>Total Work Order: <strong>0</strong></span>
          <div className="flex items-center gap-1">
            <span>Status</span>
            <select style={{ height: 26, padding: "0 6px", border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, fontSize: 12 }}>
              <option>All</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Closed</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <span>Timeline Status</span>
            <select style={{ height: 26, padding: "0 6px", border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, fontSize: 12 }}>
              <option>All</option>
              <option>On Time</option>
              <option>Overdue</option>
            </select>
          </div>
          <button style={{ background: "none", border: "none", color: "rgba(0,0,0,0.45)", cursor: "pointer", fontSize: 14 }}>🗑</button>
        </div>

        <EmptyState message="No Data Available" />

        {/* Pagination */}
        <div className="flex items-center justify-end gap-2 px-4" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>‹</span>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>›</span>
          <select style={{ height: 26, padding: "0 6px", border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, fontSize: 12 }}>
            <option>50/page</option>
          </select>
          <span>Total 0</span>
        </div>
      </div>
    </AppLayout>
  );
}
