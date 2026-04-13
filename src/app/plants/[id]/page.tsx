"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// ── Tiny SVG icons ──────────────────────────────────────────────
function SolarPanelIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <rect x="2" y="8" width="14" height="10" rx="1" fill="#048fff" opacity="0.8" stroke="#048fff" strokeWidth="0.5"/>
      <rect x="18" y="8" width="14" height="10" rx="1" fill="#048fff" opacity="0.8" stroke="#048fff" strokeWidth="0.5"/>
      <rect x="2" y="20" width="14" height="10" rx="1" fill="#048fff" opacity="0.8" stroke="#048fff" strokeWidth="0.5"/>
      <rect x="18" y="20" width="14" height="10" rx="1" fill="#048fff" opacity="0.8" stroke="#048fff" strokeWidth="0.5"/>
      <line x1="2" y1="13" x2="16" y2="13" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
      <line x1="18" y1="13" x2="32" y2="13" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
      <line x1="2" y1="25" x2="16" y2="25" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
      <line x1="18" y1="25" x2="32" y2="25" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
      <line x1="9" y1="8" x2="9" y2="30" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
      <line x1="25" y1="8" x2="25" y2="30" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"/>
    </svg>
  );
}

function InverterIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect x="4" y="6" width="24" height="20" rx="3" fill="#f0f1f5" stroke="#bbb" strokeWidth="1.2"/>
      <rect x="7" y="9" width="8" height="5" rx="1" fill="#ccc"/>
      <rect x="17" y="9" width="8" height="5" rx="1" fill="#ccc"/>
      <line x1="8" y1="18" x2="24" y2="18" stroke="#ddd" strokeWidth="1"/>
      <line x1="8" y1="21" x2="20" y2="21" stroke="#ddd" strokeWidth="1"/>
      <circle cx="25" cy="21" r="2" fill="#52c41a"/>
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M16 4 L28 28 L4 28 Z" fill="none" stroke="#faad14" strokeWidth="1.5"/>
      <line x1="16" y1="4" x2="16" y2="28" stroke="#faad14" strokeWidth="1.2"/>
      <line x1="10" y1="16" x2="22" y2="16" stroke="#faad14" strokeWidth="1.2"/>
      <line x1="7" y1="22" x2="25" y2="22" stroke="#faad14" strokeWidth="1.2"/>
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M16 5 L28 16 L28 28 L20 28 L20 21 L12 21 L12 28 L4 28 L4 16 Z" fill="none" stroke="#9254de" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M16 5 L28 16" stroke="#9254de" strokeWidth="1.5"/>
      <path d="M4 16 L16 5" stroke="#9254de" strokeWidth="1.5"/>
    </svg>
  );
}

// ── Sample data: 15-min intervals for 2026-04-12 (kW readings) ───
// Values represent a realistic solar bell curve with some noise around the peak.
// Replace this array with real API data when backend is ready.
const CHART_DATA: { time: string; kw: number }[] = [
  { time: "00:00", kw: 0 }, { time: "00:15", kw: 0 }, { time: "00:30", kw: 0 }, { time: "00:45", kw: 0 },
  { time: "01:00", kw: 0 }, { time: "01:15", kw: 0 }, { time: "01:30", kw: 0 }, { time: "01:45", kw: 0 },
  { time: "02:00", kw: 0 }, { time: "02:15", kw: 0 }, { time: "02:30", kw: 0 }, { time: "02:45", kw: 0 },
  { time: "03:00", kw: 0 }, { time: "03:15", kw: 0 }, { time: "03:30", kw: 0 }, { time: "03:45", kw: 0 },
  { time: "04:00", kw: 0 }, { time: "04:15", kw: 0 }, { time: "04:30", kw: 0 }, { time: "04:45", kw: 0 },
  { time: "05:00", kw: 2 }, { time: "05:15", kw: 5 }, { time: "05:30", kw: 11 }, { time: "05:45", kw: 19 },
  { time: "06:00", kw: 31 }, { time: "06:15", kw: 47 }, { time: "06:30", kw: 64 }, { time: "06:45", kw: 82 },
  { time: "07:00", kw: 101 }, { time: "07:15", kw: 119 }, { time: "07:30", kw: 136 }, { time: "07:45", kw: 152 },
  { time: "08:00", kw: 166 }, { time: "08:15", kw: 178 }, { time: "08:30", kw: 189 }, { time: "08:45", kw: 198 },
  { time: "09:00", kw: 209 }, { time: "09:15", kw: 216 }, { time: "09:30", kw: 223 }, { time: "09:45", kw: 231 },
  { time: "10:00", kw: 238 }, { time: "10:15", kw: 244 }, { time: "10:30", kw: 252 }, { time: "10:45", kw: 258 },
  { time: "11:00", kw: 263 }, { time: "11:15", kw: 271 }, { time: "11:30", kw: 276 }, { time: "11:45", kw: 282 },
  { time: "12:00", kw: 288 }, { time: "12:15", kw: 279 }, { time: "12:30", kw: 291 }, { time: "12:45", kw: 284 },
  { time: "13:00", kw: 298 }, { time: "13:15", kw: 271 }, { time: "13:30", kw: 263 }, { time: "13:45", kw: 278 },
  { time: "14:00", kw: 287 }, { time: "14:15", kw: 274 }, { time: "14:30", kw: 265 }, { time: "14:45", kw: 259 },
  { time: "15:00", kw: 248 }, { time: "15:15", kw: 239 }, { time: "15:30", kw: 228 }, { time: "15:45", kw: 219 },
  { time: "16:00", kw: 208 }, { time: "16:15", kw: 197 }, { time: "16:30", kw: 185 }, { time: "16:45", kw: 172 },
  { time: "17:00", kw: 158 }, { time: "17:15", kw: 144 }, { time: "17:30", kw: 129 }, { time: "17:45", kw: 114 },
  { time: "18:00", kw: 98 }, { time: "18:15", kw: 82 }, { time: "18:30", kw: 67 }, { time: "18:45", kw: 53 },
  { time: "19:00", kw: 40 }, { time: "19:15", kw: 29 }, { time: "19:30", kw: 19 }, { time: "19:45", kw: 11 },
  { time: "20:00", kw: 5 }, { time: "20:15", kw: 2 }, { time: "20:30", kw: 0 }, { time: "20:45", kw: 0 },
  { time: "21:00", kw: 0 }, { time: "21:15", kw: 0 }, { time: "21:30", kw: 0 }, { time: "21:45", kw: 0 },
  { time: "22:00", kw: 0 }, { time: "22:15", kw: 0 }, { time: "22:30", kw: 0 }, { time: "22:45", kw: 0 },
  { time: "23:00", kw: 0 }, { time: "23:15", kw: 0 }, { time: "23:30", kw: 0 }, { time: "23:45", kw: 0 },
];

const WEATHER_DATA: { hour: number; icon: string }[] = [
  { hour: 0, icon: "🌙" }, { hour: 3, icon: "🌙" }, { hour: 6, icon: "🌤" },
  { hour: 9, icon: "⛅" }, { hour: 12, icon: "☀" }, { hour: 15, icon: "☀" },
  { hour: 18, icon: "⛅" }, { hour: 21, icon: "🌙" },
];

// Shared margin constants used by both draw functions
const CHART_MARGIN = { L: 52, R: 12, T: 34, B: 28 } as const;

// ── Production canvas chart ───────────────────────────────────────
function ProductionChart({ showLine, showWeather }: { showLine: boolean; showWeather: boolean }) {
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  // Store layout in a ref so the mouse handler can access it without stale closure
  const layoutRef = useRef({ W: 0, H: 0, L: 52, R: 12, T: 34, B: 28, cW: 0, cH: 0, baseline: 0, n: 0 });

  // ── Draw the static chart ──────────────────────────────────────
  const drawBase = useCallback(() => {
    const canvas = baseCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const W = container.clientWidth;
    const H = container.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    // Sync overlay canvas size too
    const overlay = overlayCanvasRef.current;
    if (overlay) {
      overlay.width = W * dpr;
      overlay.height = H * dpr;
      overlay.style.width = W + "px";
      overlay.style.height = H + "px";
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const { L, R, T, B } = CHART_MARGIN;
    const cW = W - L - R;
    const cH = H - T - B;
    const maxV = 300;
    const n = CHART_DATA.length;

    const px = (i: number) => L + (i / (n - 1)) * cW;
    const py = (v: number) => T + cH - (Math.max(0, Math.min(maxV, v)) / maxV) * cH;
    const baseline = py(0);

    // Save layout for mouse handler
    layoutRef.current = { W, H, L, R, T, B, cW, cH, baseline, n };

    // ── Y grid + labels ──
    ctx.font = "11px system-ui, sans-serif";
    [50, 100, 150, 200, 250, 300].forEach(v => {
      const y = py(v);
      ctx.beginPath();
      ctx.moveTo(L, y);
      ctx.lineTo(W - R, y);
      ctx.strokeStyle = "rgba(0,0,0,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(String(v), L - 6, y);
    });

    // kW unit
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillText("kW", L - 6, T - 6);

    // Baseline
    ctx.beginPath();
    ctx.moveTo(L, baseline);
    ctx.lineTo(W - R, baseline);
    ctx.strokeStyle = "rgba(0,0,0,0.13)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── X labels ──
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    [0,3,6,9,12,15,18,21,24].forEach(h => {
      const idx = Math.min(Math.round((h / 24) * (n - 1)), n - 1);
      const x = L + (idx / (n - 1)) * cW;
      ctx.fillText(h === 24 ? "24:00" : String(h).padStart(2,"0") + ":00", x, baseline + 6);
    });

    // ── Weather icons ──
    if (showWeather) {
      ctx.font = "14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      WEATHER_DATA.forEach(({ hour, icon }) => {
        const idx = Math.min(Math.round((hour / 24) * (n - 1)), n - 1);
        const x = L + (idx / (n - 1)) * cW;
        ctx.globalAlpha = 0.55;
        ctx.fillText(icon, x, T - 6);
        ctx.globalAlpha = 1;
      });
    }

    // ── Area fill + line ──
    if (showLine) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(L, T, cW, cH);
      ctx.clip();

      const grad = ctx.createLinearGradient(0, T, 0, baseline);
      grad.addColorStop(0, "rgba(4,143,255,0.22)");
      grad.addColorStop(1, "rgba(4,143,255,0.02)");

      ctx.beginPath();
      ctx.moveTo(px(0), baseline);
      CHART_DATA.forEach((d, i) => ctx.lineTo(px(i), py(d.kw)));
      ctx.lineTo(px(n - 1), baseline);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      CHART_DATA.forEach((d, i) => {
        if (i === 0) ctx.moveTo(px(i), py(d.kw));
        else ctx.lineTo(px(i), py(d.kw));
      });
      ctx.strokeStyle = "#048fff";
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.restore();
    }
  }, [showLine, showWeather]);

  // ── Draw cursor on the overlay canvas ─────────────────────────
  const drawCursor = useCallback((mouseX: number | null) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { W, H, L, R, T, cW, cH, baseline, n } = layoutRef.current;
    ctx.clearRect(0, 0, W * dpr, H * dpr);
    if (mouseX === null) return;

    // Snap to nearest data point
    const frac = Math.max(0, Math.min(1, (mouseX - L) / cW));
    const idx = Math.round(frac * (n - 1));
    const clampedIdx = Math.max(0, Math.min(n - 1, idx));
    const point = CHART_DATA[clampedIdx];
    if (!point) return;

    const snapX = L + (clampedIdx / (n - 1)) * cW;
    const maxV = 300;
    const dotY = T + cH - (Math.max(0, Math.min(maxV, point.kw)) / maxV) * cH;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Vertical dashed line
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(snapX, T);
    ctx.lineTo(snapX, baseline);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Dot on the line
    ctx.beginPath();
    ctx.arc(snapX, dotY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#048fff";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ── Tooltip box ──
    const date = "2026/04/12";
    const timeStr = point.time + ":00";
    const line1 = `${date} ${timeStr}`;
    const line2 = `Solar Power  ${point.kw.toFixed(2)}kW`;

    ctx.font = "bold 11px system-ui, sans-serif";
    const w1 = ctx.measureText(line1).width;
    ctx.font = "11px system-ui, sans-serif";
    const w2 = ctx.measureText(line2).width;
    const boxW = Math.max(w1, w2) + 20;
    const boxH = 42;
    const pad = 6;

    // Position: prefer right of cursor, flip left if too close to right edge
    let bx = snapX + 10;
    if (bx + boxW > W - R) bx = snapX - boxW - 10;
    const by = Math.max(T, dotY - boxH / 2);

    // Shadow
    ctx.shadowColor = "rgba(0,0,0,0.18)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    // Box background
    ctx.fillStyle = "rgba(30,36,50,0.88)";
    ctx.beginPath();
    (ctx as CanvasRenderingContext2D & { roundRect?: (x:number,y:number,w:number,h:number,r:number)=>void }).roundRect?.(bx, by, boxW, boxH, 4);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Tooltip text
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "10px system-ui, sans-serif";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(line1, bx + pad, by + pad + 2);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(line2, bx + pad, by + pad + 18);

    ctx.restore();
  }, []);

  // Resize: redraw base + clear overlay
  useEffect(() => {
    drawBase();
    const ro = new ResizeObserver(drawBase);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [drawBase]);

  // Mouse handlers
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = overlayCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    drawCursor(e.clientX - rect.left);
  }, [drawCursor]);

  const handleMouseLeave = useCallback(() => {
    drawCursor(null);
  }, [drawCursor]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* Base chart layer */}
      <canvas ref={baseCanvasRef} style={{ display: "block", position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {/* Cursor overlay — on top, receives mouse events */}
      <canvas
        ref={overlayCanvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ display: "block", position: "absolute", inset: 0, width: "100%", height: "100%", cursor: "crosshair" }}
      />
    </div>
  );
}

// ── Planned production bar chart ─────────────────────────────────
function PlannedProductionChart() {
  const months = [8, 35, 40, 15, 0, 0, 0, 0, 0, 0, 0, 0];
  const maxV = 45;
  const w = 460; const h = 160;
  const barW = 22; const gap = (w - 40) / 12;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {/* Y gridlines */}
      {[0, 15, 30, 45].map(v => {
        const y = h - 25 - (v / maxV) * (h - 40);
        return (
          <g key={v}>
            <line x1={30} y1={y} x2={w-10} y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth="1"/>
            <text x={26} y={y+4} textAnchor="end" fontSize="9" fill="rgba(0,0,0,0.4)">{v}</text>
          </g>
        );
      })}
      <text x={10} y={14} fontSize="9" fill="rgba(0,0,0,0.45)">MWh</text>
      {/* Bars */}
      {months.map((v, i) => {
        const x = 30 + i * gap + gap / 2 - barW / 2;
        const barH = (v / maxV) * (h - 40);
        const y = h - 25 - barH;
        return (
          <g key={i}>
            {v > 0 && <rect x={x} y={y} width={barW} height={barH} fill="#048fff" rx="1"/>}
            <text x={x + barW/2} y={h-10} textAnchor="middle" fontSize="9" fill="rgba(0,0,0,0.4)">{i+1}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Main page ────────────────────────────────────────────────────
export default function PlantDetailPage() {
  const router = useRouter();
  const [timeTab, setTimeTab] = useState<"Day"|"Month"|"Year"|"Total">("Day");
  const [flowTab, setFlowTab] = useState<"Flow Graph"|"Inverter"|"Alerts">("Flow Graph");
  const [sideNav, setSideNav] = useState<"Dashboard"|"Devices"|"Alerts"|"About"|"Authorizations"|"O&MBusiness">("Dashboard");
  const [showSolarPower, setShowSolarPower] = useState(true);
  const [showWeather, setShowWeather] = useState(true);
  const [expandedNav, setExpandedNav] = useState<Set<string>>(new Set());

  const sideNavItems = ["Dashboard","Devices","Alerts","About","Authorizations","O&MBusiness"] as const;
  const subItems: Record<string, { label: string; path?: string }[]> = {
    "About": [
      { label: "Plant Info", path: "/plants/1/about/plant-info" },
      { label: "Photo", path: "/plants/1/about/photo" },
    ],
    "O&MBusiness": [
      { label: "Work Order", path: "/plants/1/om/work-order" },
      { label: "Plan", path: "/plants/1/om/plan" },
      { label: "Maintenance Record", path: "/plants/1/om/maintenance" },
    ],
  };

  const toggleExpand = (item: string) => {
    setExpandedNav(prev => {
      const n = new Set(prev);
      n.has(item) ? n.delete(item) : n.add(item);
      return n;
    });
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f5f6f8", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif", fontSize: 12, color: "rgb(81,85,97)" }}>

      {/* ── Left sidebar ── */}
      <div style={{ width: 120, flexShrink: 0, backgroundColor: "#fff", borderRight: "1px solid rgba(37,43,58,0.08)", display: "flex", flexDirection: "column" }}>
        {/* Cover image */}
        <div style={{ height: 80, backgroundColor: "#b8cfe0", position: "relative", overflow: "hidden", cursor: "pointer" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(135deg, #6a8fa5 0%, #4a7f9a 50%, #2a5f7a 100%)" }}/>
          <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.8)" }}>Upload Cover</div>
        </div>
        <div style={{ padding: "8px 10px", fontSize: 11, color: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
          Capacity: 300 kWp
        </div>
        {/* Nav items */}
        {sideNavItems.map(item => {
          const hasChildren = item in subItems;
          const isExpanded = expandedNav.has(item);
          const isActive = sideNav === item;
          return (
            <div key={item}>
              <button
                onClick={() => {
                  if (item === "Devices") { router.push("/plants/1/devices"); return; }
                  if (item === "Alerts") { router.push("/plants/1/alerts"); return; }
                  if (hasChildren) { toggleExpand(item); setSideNav(item); return; }
                  setSideNav(item);
                }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 12px",
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: 12,
                  color: isActive ? "#048fff" : "rgba(0,0,0,0.65)",
                  borderLeft: isActive ? "3px solid #048fff" : "3px solid transparent",
                  fontWeight: isActive ? 500 : 400,
                  textAlign: "left",
                }}
              >
                {item}
                {hasChildren && (
                  <span style={{ fontSize: 9, marginLeft: "auto", transition: "transform 0.2s", display: "inline-block", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
                )}
              </button>
              {hasChildren && isExpanded && (
                <div style={{ backgroundColor: "#f8f9fb" }}>
                  {subItems[item].map(sub => (
                    <button
                      key={sub.label}
                      onClick={() => sub.path && router.push(sub.path)}
                      style={{
                        width: "100%", display: "block", padding: "7px 12px 7px 20px",
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: 11, color: "rgba(0,0,0,0.55)", textAlign: "left",
                        borderLeft: "3px solid transparent",
                      }}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Main content ── */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>

        {/* Top bar */}
        <div style={{ backgroundColor: "#fff", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "0 16px" }}>
          {/* Back + name row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 40, borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => router.push("/plants")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#048fff" }}>
                ← Back to Plant list
              </button>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Xrysavgi</span>
              <span style={{ fontSize: 10, color: "rgba(0,0,0,0.35)" }}>ID65271149</span>
              <span style={{ fontSize: 11, color: "rgb(82,196,26)", display: "flex", alignItems: "center", gap: 3 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "rgb(82,196,26)", display: "inline-block" }}/>
                Online
              </span>
              <span style={{ fontSize: 11, color: "rgb(82,196,26)", display: "flex", alignItems: "center", gap: 3 }}>
                ✓ No Alerts
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)" }}>Last update 2026/04/13 00:43:22 UTC+03:00</span>
              {["Close","Compare","Add","Edit","More"].map(btn => (
                <button key={btn} style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 11, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>{btn}</button>
              ))}
            </div>
          </div>
          {/* Subtitle row */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, height: 28, fontSize: 11, color: "#048fff" }}>
            <span style={{ cursor: "pointer" }}>External plant, view permissions</span>
            <span style={{ cursor: "pointer", color: "rgba(0,0,0,0.45)" }}>Edit Tags</span>
          </div>
        </div>

        {/* Chart + right panel */}
        <div style={{ display: "flex", flex: 1, minHeight: 0 }}>

          {/* ── Chart area ── */}
          <div style={{ flex: 1, minWidth: 0, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Time controls */}
            <div style={{ backgroundColor: "#fff", borderRadius: 4, border: "1px solid rgba(37,43,58,0.08)", padding: "10px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
                  {(["Day","Month","Year","Total"] as const).map(t => (
                    <button key={t} onClick={() => setTimeTab(t)} style={{
                      height: 28, padding: "0 14px",
                      border: "1px solid rgba(37,43,58,0.15)",
                      borderRight: t === "Total" ? undefined : "none",
                      borderRadius: t === "Day" ? "4px 0 0 4px" : t === "Total" ? "0 4px 4px 0" : 0,
                      background: timeTab === t ? "#048fff" : "#fff",
                      color: timeTab === t ? "#fff" : "rgba(0,0,0,0.65)",
                      fontSize: 12, cursor: "pointer",
                    }}>{t}</button>
                  ))}
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: 12 }}>
                    <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.45)" }}>‹</button>
                    <span style={{ fontSize: 12, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, padding: "2px 10px" }}>2026/04/12</span>
                    <span style={{ fontSize: 12, color: "rgba(0,0,0,0.35)", cursor: "pointer" }}>📅</span>
                    <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.45)" }}>›</button>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button style={{ height: 28, width: 32, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.55)" }}>↓</button>
                  <button style={{ height: 28, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>Select Parameters</button>
                  <button style={{ height: 28, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>Power&Weather ▾</button>
                </div>
              </div>

              {/* Info box */}
              <div style={{ display: "inline-block", border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, padding: "8px 16px", marginBottom: 8, backgroundColor: "rgba(4,143,255,0.02)" }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: "rgb(81,85,97)" }}>1.64 MWh</div>
                <div style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", marginTop: 2 }}>Solar Production</div>
              </div>

              {/* Chart */}
              <div style={{ width: "100%", height: 300 }}>
                <ProductionChart showLine={showSolarPower} showWeather={showWeather} />
              </div>

              {/* Legend */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 4, fontSize: 11, color: "rgba(0,0,0,0.55)" }}>
                <span
                  onClick={() => setShowSolarPower(p => !p)}
                  style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", opacity: showSolarPower ? 1 : 0.35, userSelect: "none" }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#048fff", display: "inline-block" }}/>
                  Solar Power
                </span>
                <span
                  onClick={() => setShowWeather(p => !p)}
                  style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", opacity: showWeather ? 1 : 0.35, userSelect: "none" }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.2)", display: "inline-block" }}/>
                  Weather
                </span>
              </div>
            </div>

            {/* Bottom cards row */}
            <div style={{ display: "flex", gap: 12 }}>

              {/* Inverter Rankings */}
              <div style={{ flex: 1, backgroundColor: "#fff", borderRadius: 4, border: "1px solid rgba(37,43,58,0.08)", padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>Inverter Rankings <span style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", fontWeight: 400 }}>Up to 10</span></span>
                  <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.45)" }}>→</button>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ backgroundColor: "rgb(240,241,245)" }}>
                      {["Inverter Name", "Peak Hours Today(h) ↑", "Power Normalized ①"].map(h => (
                        <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontSize: 11, fontWeight: 500, color: "rgba(0,0,0,0.55)", whiteSpace: "nowrap" }}>
                          {h === "Peak Hours Today(h) ↑" ? <span style={{ color: "#048fff" }}>{h}</span> : h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {["Inverter 1","Inverter 2","Inverter 3"].map((name, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
                        <td style={{ padding: "8px 10px", fontSize: 12, color: "#048fff", cursor: "pointer" }}>{name}</td>
                        <td style={{ padding: "8px 10px", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>--</td>
                        <td style={{ padding: "8px 10px", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>--</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Planned Production */}
              <div style={{ flex: 1, backgroundColor: "#fff", borderRadius: 4, border: "1px solid rgba(37,43,58,0.08)", padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>Planned Production</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {["Year","Total"].map(t => (
                      <button key={t} style={{ height: 24, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: t === "Year" ? "#048fff" : "#fff", color: t === "Year" ? "#fff" : "rgba(0,0,0,0.65)", fontSize: 11, cursor: "pointer" }}>{t}</button>
                    ))}
                    <button style={{ height: 24, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 11, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>Export</button>
                    <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.45)" }}>‹</button>
                    <span style={{ fontSize: 11, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, padding: "1px 8px" }}>2026</span>
                    <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)" }}>📅</span>
                    <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "rgba(0,0,0,0.45)" }}>›</button>
                  </div>
                </div>
                <PlannedProductionChart />
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 10, color: "rgba(0,0,0,0.45)", marginTop: 4 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, backgroundColor: "#048fff", display: "inline-block", borderRadius: 1 }}/> Monthly Solar Production</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, backgroundColor: "#bfbfbf", display: "inline-block", borderRadius: 1 }}/> Monthly Planned Production</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, backgroundColor: "#d3f0d3", display: "inline-block", borderRadius: 1 }}/> Monthly Completion</span>
                </div>
              </div>
            </div>

            {/* System Summary */}
            <div style={{ backgroundColor: "#fff", borderRadius: 4, border: "1px solid rgba(37,43,58,0.08)", padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>System Summary</div>
              <div style={{ display: "flex", gap: 40 }}>
                {[
                  { label: "Inverter", icon: "⚡", count: 3, offline: 0, alerts: 0 },
                  { label: "Logger", icon: "📡", count: 1, offline: 0, alerts: 0 },
                ].map(item => (
                  <div key={item.label} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{item.label} <span style={{ fontWeight: 400, color: "#048fff" }}>{item.count}</span></div>
                      <div style={{ display: "flex", gap: 12, fontSize: 11, color: "rgba(0,0,0,0.55)" }}>
                        <span>{item.offline} Offline</span>
                        <span>{item.alerts} Alerts</span>
                      </div>
                      <button style={{ marginTop: 4, background: "none", border: "none", color: "#048fff", fontSize: 11, cursor: "pointer", padding: 0 }}>View</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── Right panel ── */}
          <div style={{ width: 220, flexShrink: 0, backgroundColor: "#fff", borderLeft: "1px solid rgba(37,43,58,0.08)", display: "flex", flexDirection: "column" }}>
            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid rgba(37,43,58,0.1)" }}>
              {(["Flow Graph","Inverter","Alerts"] as const).map(t => (
                <button key={t} onClick={() => setFlowTab(t)} style={{
                  flex: 1, height: 36, background: "none", border: "none", cursor: "pointer",
                  fontSize: 11, fontWeight: flowTab === t ? 500 : 400,
                  color: flowTab === t ? "#048fff" : "rgba(0,0,0,0.55)",
                  borderBottom: flowTab === t ? "2px solid #048fff" : "2px solid transparent",
                  whiteSpace: "nowrap",
                }}>{t}</button>
              ))}
            </div>

            {flowTab === "Flow Graph" && (
              <div style={{ flex: 1, padding: 12, display: "flex", flexDirection: "column", gap: 4 }}>
                {/* Weather */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(0,0,0,0.55)", marginBottom: 8 }}>
                  <span style={{ fontSize: 20 }}>⛅</span>
                  <span>15°C</span>
                </div>

                {/* Flow diagram */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, flex: 1 }}>
                  {/* Solar panels */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <SolarPanelIcon />
                    <div style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", marginTop: 2 }}>0 W</div>
                  </div>
                  {/* Arrow down */}
                  <div style={{ width: 1, height: 24, backgroundColor: "#ddd", margin: "4px 0" }}/>
                  {/* Inverter */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <InverterIcon />
                  </div>
                  {/* Arrow down */}
                  <div style={{ width: 1, height: 24, backgroundColor: "#ddd", margin: "4px 0" }}/>
                  {/* Grid */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <GridIcon />
                  </div>
                  {/* Arrow down */}
                  <div style={{ width: 1, height: 24, backgroundColor: "#ddd", margin: "4px 0" }}/>
                  {/* Home/Load */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <HomeIcon />
                  </div>
                </div>

                {/* Environmental benefits */}
                <div style={{ borderTop: "1px solid rgba(37,43,58,0.08)", paddingTop: 10, marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8, color: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", gap: 4 }}>
                    Environmental & Economic Benefits
                    <span style={{ fontSize: 10, color: "rgba(0,0,0,0.35)" }}>ⓘ</span>
                  </div>
                  {[
                    { icon: "⛽", label: "Standard Coal Saved", value: "21.68 t" },
                    { icon: "☁", label: "CO₂ Emission Reduction", value: "56.37 t" },
                    { icon: "🌲", label: "Trees Planted", value: "3873.36 Trees" },
                    { icon: "💰", label: "Total Yields", value: "4.62 kEUR" },
                  ].map(item => (
                    <div key={item.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, fontSize: 11 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4, color: "rgba(0,0,0,0.55)" }}>
                        <span>{item.icon}</span> {item.label}
                      </span>
                      <span style={{ fontWeight: 500, color: "rgb(81,85,97)" }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {flowTab === "Inverter" && (
              <div style={{ padding: 16, fontSize: 12, color: "rgba(0,0,0,0.45)" }}>
                {["Inverter 1","Inverter 2","Inverter 3"].map((inv, i) => (
                  <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid rgba(37,43,58,0.06)", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#048fff", cursor: "pointer" }}>{inv}</span>
                    <span style={{ color: "rgb(82,196,26)" }}>● Online</span>
                  </div>
                ))}
              </div>
            )}

            {flowTab === "Alerts" && (
              <div style={{ padding: 16, fontSize: 12, color: "rgba(0,0,0,0.45)", textAlign: "center", marginTop: 40 }}>
                ✓ No active alerts
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
