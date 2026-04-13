import AppLayout from "@/components/AppLayout";

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="p-6" style={{ fontSize: 13, color: "rgb(81,85,97)" }}>
        <h1 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>Dashboard</h1>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Today Solar Production", value: "0", unit: "kWh" },
            { label: "Monthly Solar Production", value: "28.08k", unit: "kWh" },
            { label: "Total Production", value: "19,271", unit: "kWh" },
            { label: "Total Installed Capacity", value: "1.45 MW" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                backgroundColor: "#fff",
                border: "1px solid rgba(37,43,58,0.1)",
                borderRadius: 4,
                padding: "16px 20px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              <div style={{ fontSize: 12, color: "rgba(0,0,0,0.45)", marginBottom: 8 }}>{stat.label}</div>
              <div style={{ fontSize: 22, fontWeight: 600, color: "#048fff" }}>
                {stat.value}
                {stat.unit && (
                  <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 4, color: "rgba(0,0,0,0.45)" }}>
                    {stat.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Fleet Status */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div
            style={{
              border: "1px solid rgba(37,43,58,0.1)",
              borderRadius: 4,
              padding: "16px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 16, color: "rgb(81,85,97)" }}>
              Fleet Status
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Plants", value: "3", color: "#048fff" },
                { label: "Online Plants", value: "2", color: "rgb(82,196,26)" },
                { label: "Offline Plants", value: "0", color: "rgb(255,77,79)" },
                { label: "Rooftop Office Plants", value: "0", color: "rgba(0,0,0,0.45)" },
                { label: "Plants with Alerts", value: "0", color: "rgb(250,173,20)" },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div style={{ fontSize: 20, fontWeight: 600, color: item.color }}>{item.value}</div>
                  <div style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", marginTop: 4 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Production placeholder */}
          <div
            style={{
              border: "1px solid rgba(37,43,58,0.1)",
              borderRadius: 4,
              padding: "16px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
            }}
          >
            <div
              className="flex items-center justify-between"
              style={{ fontSize: 13, fontWeight: 500, marginBottom: 16 }}
            >
              <span>Historical Production</span>
              <div className="flex gap-2" style={{ fontSize: 12 }}>
                {["Day", "Year", "Decade"].map((t) => (
                  <button
                    key={t}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 3,
                      border: "1px solid rgba(37,43,58,0.15)",
                      background: t === "Day" ? "#048fff" : "none",
                      color: t === "Day" ? "#fff" : "rgba(0,0,0,0.65)",
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {/* Bar chart mock */}
            <div className="flex items-end gap-1" style={{ height: 80 }}>
              {[30, 65, 45, 80, 55, 70, 40, 90, 60, 75, 50, 85].map((h, i) => (
                <div
                  key={i}
                  className="flex-1"
                  style={{
                    height: `${h}%`,
                    backgroundColor: "#048fff",
                    borderRadius: "2px 2px 0 0",
                    opacity: 0.8,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Rankings tables */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { title: "Peak Hour Rankings", cols: ["Name", "Address", "kWh/kWp"] },
            { title: "Power Normalization Rankings", cols: ["Name", "kWh/kWp"] },
          ].map((table) => (
            <div
              key={table.title}
              style={{
                border: "1px solid rgba(37,43,58,0.1)",
                borderRadius: 4,
                overflow: "hidden",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              <div
                style={{
                  padding: "10px 16px",
                  backgroundColor: "rgb(240,241,245)",
                  fontSize: 13,
                  fontWeight: 500,
                  borderBottom: "1px solid rgba(37,43,58,0.08)",
                }}
              >
                {table.title}
              </div>
              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {table.cols.map((col) => (
                      <th
                        key={col}
                        style={{
                          padding: "8px 12px",
                          textAlign: "left",
                          fontSize: 12,
                          fontWeight: 500,
                          color: "rgba(0,0,0,0.5)",
                          backgroundColor: "rgb(248,249,250)",
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["ZAPRA DESPOINA", "Ελασσόνας - Κοζάνης...", "4.26"],
                    ["Xrysavgi", "Xrisavgi Trikalon...", "5.5"],
                  ].map((row, i) => (
                    <tr key={i} style={{ borderTop: "1px solid rgba(37,43,58,0.06)" }}>
                      {row.slice(0, table.cols.length).map((cell, j) => (
                        <td
                          key={j}
                          style={{
                            padding: "8px 12px",
                            fontSize: 12,
                            color: j === 0 ? "#048fff" : "rgba(0,0,0,0.65)",
                          }}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
