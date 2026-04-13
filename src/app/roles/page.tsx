"use client";
import AppLayout from "@/components/AppLayout";

const ROLES = [
  { name: "Super admin", desc: "This role only for the Group management personnel, can view all plants, members, and there is only one super administrator in the business." },
  { name: "Common User", desc: "This role has permissions to view plants and can only view data for the own plants." },
  { name: "Headquarters OMIS Director", desc: "This role is used for OMIS management personnel to add, delete, modify, and process plants / devices / alerts, modify and process work orders, and can view all members of the business and can only add sub-groups members." },
  { name: "Agency", desc: "This role is used for O&M agent, can add plant (devices), cannot delete, modify plants, cannot modify and process work orders; cannot add or view all members of the business, but can only view the agents and work members of the agents owned." },
  { name: "Local O&M Director", desc: "This role is used for local O&M management personnel, can add, delete, modify plants / devices, cannot delete, modify plants, process work orders in addition, other members of the business but can only view plants and work members." },
];

export default function RolesPage() {
  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Role</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Add a New Role
          </button>
        </div>

        <div style={{ padding: "8px 16px 4px", fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          A role is useful for dividing an object (objects, customers, and devices) and the functions it can use. When you assign a role to a member, the member can view the related plant data and execute the function authorized by the role.
        </div>

        <div style={{ margin: "8px 16px" }}>
          <table className="w-full" style={{ borderCollapse: "collapse", border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, overflow: "hidden" }}>
            <thead>
              <tr style={{ backgroundColor: "rgb(240,241,245)" }}>
                {["Role", "Description", "Operation"].map(col => (
                  <th key={col} style={{ padding: "10px 12px", textAlign: "left", fontSize: 12, fontWeight: 500, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.1)" }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES.map((r, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(37,43,58,0.06)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(37,43,58,0.02)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}>
                  <td style={{ padding: "12px", fontSize: 12, fontWeight: 500, color: "rgb(81,85,97)", whiteSpace: "nowrap", width: 220 }}>{r.name}</td>
                  <td style={{ padding: "12px", fontSize: 12, color: "rgba(0,0,0,0.65)", lineHeight: "18px" }}>{r.desc}</td>
                  <td style={{ padding: "12px", fontSize: 12, whiteSpace: "nowrap" }}>
                    <button style={{ color: "#048fff", background: "none", border: "none", cursor: "pointer" }}>✏</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 mt-2" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>‹</span>
          <button style={{ width: 26, height: 26, borderRadius: 4, backgroundColor: "#048fff", color: "#fff", border: "none", fontSize: 12 }}>1</button>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>›</span>
          <span>Total {ROLES.length}</span>
        </div>
      </div>
    </AppLayout>
  );
}
