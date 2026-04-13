"use client";
import AppLayout from "@/components/AppLayout";

const MEMBERS = [
  { name: "xxxxxxxxxxxxxxxxx", status: "Normal", role: "Super admin", department: "—", phone: "xxxxxxxx", email: "v.ntente@horizonae.gr" },
];

export default function MembersPage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Dep./Member</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            + Add a New Member
          </button>
        </div>

        {/* Department selector */}
        <div className="flex items-center gap-3 px-4" style={{ height: 44, borderBottom: "1px solid rgba(37,43,58,0.08)" }}>
          <button style={{ height: 28, padding: "0 12px", backgroundColor: "rgba(4,143,255,0.1)", color: "#048fff", borderRadius: 14, border: "1px solid #048fff", fontSize: 12, cursor: "pointer" }}>
            undefined (1) ▾
          </button>
          <div className="ml-auto flex items-center gap-2" style={{ fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
            <button style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer" }}>+ Add Sub-Grp/Dep.</button>
            <button style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer" }}>Add Sub-Grp Copy</button>
            <button style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer" }}>Add to Parallel Grp</button>
            <button style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer" }}>O&M Departments</button>
            <button style={{ height: 28, padding: "0 8px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "none", fontSize: 12, cursor: "pointer" }}>Delete</button>
          </div>
        </div>

        {/* Table */}
        <div style={{ margin: "0 16px 16px" }}>
          <table className="w-full" style={{ borderCollapse: "collapse", border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, overflow: "hidden" }}>
            <thead>
              <tr style={{ backgroundColor: "rgb(240,241,245)" }}>
                {["Member Name", "Status", "Department", "Phone Number", "E-mail", "Operation"].map(col => (
                  <th key={col} style={{ padding: "10px 12px", textAlign: "left", fontSize: 12, fontWeight: 500, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.1)" }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MEMBERS.map((m, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
                  <td style={{ padding: "10px 12px", fontSize: 12 }}>
                    <div style={{ color: "#048fff", cursor: "pointer" }}>{m.name}</div>
                    <div style={{ color: "rgba(0,0,0,0.45)", fontSize: 11 }}>{m.role}</div>
                  </td>
                  <td style={{ padding: "10px 12px" }}>
                    <span style={{ fontSize: 12, color: "rgb(82,196,26)" }}>● {m.status}</span>
                  </td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{m.department}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{m.phone}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{m.email}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12 }}>
                    <button style={{ color: "#048fff", background: "none", border: "none", cursor: "pointer", marginRight: 8 }}>Edit</button>
                    <button style={{ color: "rgba(0,0,0,0.45)", background: "none", border: "none", cursor: "pointer" }}>connect</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-end gap-2 px-4" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>‹</span>
          <button style={{ width: 26, height: 26, borderRadius: 4, backgroundColor: "#048fff", color: "#fff", border: "none", fontSize: 12 }}>1</button>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>›</span>
          <span>50/page · Total 1</span>
        </div>
      </div>
    </AppLayout>
  );
}
