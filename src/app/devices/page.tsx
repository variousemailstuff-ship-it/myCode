"use client";
import AppLayout from "@/components/AppLayout";

const DEVICES = [
  { name: "Inverter", sn: "0123078061", status: "offline", plant: "TRIKAT", dcChannels: 1, solarPower: "--", dailyProd: "--" },
  { name: "Inverter", sn: "0122508490", status: "offline", plant: "TRIKAT", dcChannels: 1, solarPower: "--", dailyProd: "--" },
  { name: "Inverter", sn: "3000043012", status: "offline", plant: "TRIKAT", dcChannels: 1, solarPower: "--", dailyProd: "--" },
  { name: "Inverter", sn: "3000043012", status: "offline", plant: "TRIKAT", dcChannels: 1, solarPower: "--", dailyProd: "--" },
  { name: "Inverter", sn: "3000093812", status: "offline", plant: "TRIKAT", dcChannels: 1, solarPower: "--", dailyProd: "--" },
  { name: "Inverter 1", sn: "30000430", status: "online", plant: "Xrysavgi", dcChannels: 0, solarPower: "0", dailyProd: "549.91" },
  { name: "Inverter 2 (60kw)", sn: "3", status: "online", plant: "Xrysavgi", dcChannels: 0, solarPower: "0", dailyProd: "550.09" },
  { name: "Inverter 3", sn: "30000430", status: "online", plant: "ZAPRA DESPOINA", dcChannels: 0, solarPower: "0", dailyProd: "566.21" },
];

const STATUS_COLOR: Record<string, string> = {
  online: "rgb(82,196,26)",
  offline: "rgb(200,200,200)",
};

export default function DevicesPage() {
  return (
    <AppLayout>
      <div style={{ padding: "0 0 24px" }}>
        {/* Page header */}
        <div className="flex items-center justify-between px-4" style={{ height: 48, borderBottom: "1px solid rgba(37,43,58,0.1)", fontSize: 16, fontWeight: 600 }}>
          <span>Devices</span>
          <button style={{ height: 30, padding: "0 12px", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, border: "none", fontSize: 12, cursor: "pointer" }}>
            Custom Type
          </button>
        </div>

        {/* Info banner */}
        <div style={{ margin: "12px 16px", padding: "8px 12px", backgroundColor: "rgba(4,143,255,0.06)", border: "1px solid rgba(4,143,255,0.2)", borderRadius: 4, fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
          The device list displays the status of all devices under the account. You can view the real-time status and historical data of the devices under the plant by clicking on the device name. You can also log in to the app and proceed with advanced operations such as remote parameter setting.
        </div>

        {/* Table */}
        <div style={{ margin: "0 16px", border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, overflow: "hidden" }}>
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "rgb(240,241,245)" }}>
                {["Name(SN)", "Status", "Connected Plant", "DC Channels", "Solar Power(kW)", "Daily Solar Production(kWh)", "Operation"].map(col => (
                  <th key={col} style={{ padding: "10px 12px", textAlign: "left", fontSize: 12, fontWeight: 500, color: "rgba(0,0,0,0.65)", whiteSpace: "nowrap", borderBottom: "1px solid rgba(37,43,58,0.1)" }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DEVICES.map((d, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(37,43,58,0.06)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(37,43,58,0.02)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}>
                  <td style={{ padding: "10px 12px", fontSize: 12 }}>
                    <div style={{ color: "#048fff", cursor: "pointer", fontWeight: 500 }}>{d.name}</div>
                    <div style={{ color: "rgba(0,0,0,0.45)", fontSize: 11 }}>{d.sn}</div>
                  </td>
                  <td style={{ padding: "10px 12px" }}>
                    <span className="inline-flex items-center gap-1" style={{ fontSize: 12, color: d.status === "online" ? "rgb(82,196,26)" : "rgba(0,0,0,0.45)" }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: STATUS_COLOR[d.status], display: "inline-block" }} />
                      {d.status === "online" ? "Online" : "Offline"}
                    </span>
                  </td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "#048fff", cursor: "pointer" }}>{d.plant}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{d.dcChannels}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{d.solarPower}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>{d.dailyProd}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12 }}>
                    <button style={{ color: "#048fff", background: "none", border: "none", cursor: "pointer", marginRight: 8 }}>✏</button>
                    <button style={{ color: "rgba(0,0,0,0.45)", background: "none", border: "none", cursor: "pointer" }}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-end gap-2 px-4 mt-3" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>‹</span>
          <button style={{ width: 26, height: 26, borderRadius: 4, backgroundColor: "#048fff", color: "#fff", border: "none", cursor: "pointer", fontSize: 12 }}>1</button>
          <span style={{ color: "rgba(0,0,0,0.3)" }}>›</span>
          <span>50/page</span>
          <span>Total {DEVICES.length}</span>
        </div>
      </div>
    </AppLayout>
  );
}
