"use client";

import { useState, useRef, useCallback, useEffect, useLayoutEffect, useMemo } from "react";
import { useRouter } from "next/navigation";

// ── Data ────────────────────────────────────────────────────────────
interface Device {
  id: string;
  name: string;
  sn: string;
  status: "online" | "offline" | "shutdown";
  system: string;
  dcDiscrete: string;
  solarPower: string;
  performance: string;
  dailySolar: string;
  peakHours: string;
  powerNormalized: string;
  moduleCapacity: string;
  parentDevice: string;
  parentStatus: "online" | "offline";
  updated: string;
}

const INVERTERS: Device[] = [
  {
    id: "1", name: "Inverter", sn: "300004301216100030",
    status: "online",
    system: "Xrysavgi", dcDiscrete: "--", solarPower: "2.62",
    performance: "--", dailySolar: "1.40", peakHours: "--",
    powerNormalized: "--", moduleCapacity: "--",
    parentDevice: "Logger 2502175212", parentStatus: "online",
    updated: "08:35:01\n2026/04/13 UTC+03:00",
  },
  {
    id: "2", name: "Inverter", sn: "300004301216100009",
    status: "online",
    system: "Xrysavgi", dcDiscrete: "--", solarPower: "2.65",
    performance: "--", dailySolar: "1.40", peakHours: "--",
    powerNormalized: "--", moduleCapacity: "--",
    parentDevice: "Logger 2502175212", parentStatus: "online",
    updated: "08:34:57\n2026/04/13 UTC+03:00",
  },
  {
    id: "3", name: "Inverter", sn: "30000938122B100112",
    status: "online",
    system: "Xrysavgi", dcDiscrete: "--", solarPower: "2.73",
    performance: "--", dailySolar: "1.40", peakHours: "--",
    powerNormalized: "--", moduleCapacity: "--",
    parentDevice: "Logger 2502175212", parentStatus: "online",
    updated: "08:35:04\n2026/04/13 UTC+03:00",
  },
];

const LOGGERS: Device[] = [
  {
    id: "4", name: "Logger", sn: "2502175212",
    status: "online",
    system: "Xrysavgi", dcDiscrete: "--", solarPower: "--",
    performance: "--", dailySolar: "--", peakHours: "--",
    powerNormalized: "--", moduleCapacity: "--",
    parentDevice: "--", parentStatus: "online",
    updated: "01:23:10\n2026/04/13 UTC+03:00",
  },
];

// Column default widths (px): checkbox, name/sn, status, system, dcDiscrete, solarPower,
// performance, dailySolar, peakHours, powerNormalized, moduleCapacity,
// parentDevice, parentDeviceStatus, updated, operation
const DEFAULT_COL_WIDTHS = [36, 180, 90, 90, 120, 120, 110, 150, 140, 130, 140, 140, 130, 150, 90];

// ── Tooltip — fixed-position so it escapes table overflow clipping ──
function InfoTooltip({ children }: { children: React.ReactNode }) {
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  const handleEnter = () => {
    if (!iconRef.current) return;
    const r = iconRef.current.getBoundingClientRect();
    // Clamp so the 300px-wide tooltip stays within the viewport horizontally
    const x = Math.max(150, Math.min(r.left + r.width / 2, window.innerWidth - 150));
    setAnchor({ x, y: r.bottom }); // y = bottom of icon → tooltip opens downward
  };

  return (
    <span style={{ display: "inline-flex", marginLeft: 3 }}>
      <span
        ref={iconRef}
        onMouseEnter={handleEnter}
        onMouseLeave={() => setAnchor(null)}
        style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 14, height: 14, borderRadius: "50%",
          border: "1px solid rgba(0,0,0,0.3)", fontSize: 9,
          color: "rgba(0,0,0,0.45)", cursor: "default", lineHeight: 1, flexShrink: 0,
        }}
      >ℹ</span>
      {anchor && (
        <div style={{
          position: "fixed",
          top: anchor.y + 6,          // 6px below the icon's bottom edge
          left: anchor.x,
          transform: "translateX(-50%)",
          zIndex: 10000,
          backgroundColor: "#fff", color: "rgb(81,85,97)",
          borderRadius: 4, padding: "10px 12px", fontSize: 11, lineHeight: 1.7,
          maxWidth: 300, width: "max-content", pointerEvents: "none",
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
          border: "1px solid rgba(37,43,58,0.1)",
          whiteSpace: "normal", textAlign: "left",
        }}>
          {children}
        </div>
      )}
    </span>
  );
}

// ── Sort icon ──────────────────────────────────────────────────────
function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", marginLeft: 3, lineHeight: "5px", verticalAlign: "middle", flexShrink: 0 }}>
      <span style={{ fontSize: 7, color: active && dir === "asc" ? "#048fff" : "rgba(0,0,0,0.28)" }}>▲</span>
      <span style={{ fontSize: 7, color: active && dir === "desc" ? "#048fff" : "rgba(0,0,0,0.28)" }}>▼</span>
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────────────
function StatusBadge({ status }: { status: Device["status"] }) {
  const cfg = {
    online:   { color: "rgb(82,196,26)",  label: "Online" },
    offline:  { color: "rgba(0,0,0,0.35)", label: "Offline" },
    shutdown: { color: "rgb(250,140,0)",  label: "Shutdown" },
  }[status];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: cfg.color, display: "inline-block", flexShrink: 0 }} />
      <span style={{ fontSize: 12, color: cfg.color }}>{cfg.label}</span>
    </span>
  );
}

// ── Inverter detail mock data ──────────────────────────────────────
interface DcChannel { ch: string; v: string; a: string; w: string }
interface AcPhase   { ph: string; v: string; a: string; w: string }
interface MpptRow   { ch: string; v: string; a: string; totalW: string }
interface InvDetail {
  deviceType: string; regCode: string; model: string; nominalPower: string;
  swVersion: string; hwVersion: string;
  dcChannels: DcChannel[]; acPhases: AcPhase[];
  totalPower: string; dailyProd: string; totalProd: string;
  gridFreq: string; gridVoltRS: string; gridVoltST: string; gridVoltRT: string;
  mppt: MpptRow[];
  envTemp: string; dcDcTemp: string;
  unitHotTime: string; antiReverseFlow: string;
  inverterStatus: string; schedulingStatus: string;
  // Historical Data: daily kWh for last 14 days
  history: { label: string; value: number }[];
  // Intraday time-series for line chart (every 30 min from 05:00 to 19:30)
  series: {
    times: string[];
    acVoltR: number[]; acVoltS: number[]; acVoltT: number[];
    acCurrR: number[]; acCurrS: number[]; acCurrT: number[];
    acFreq: number[];  totalPow: number[];
  };
}

// Generate intraday series — 30-min slots covering 00:00–23:30 (48 points)
// Solar production bell from 06:00 (i=12) peaking 12:30 (i=25) ending 19:30 (i=39)
function makeSeries(peakPow: number, voltBase: number): InvDetail["series"] {
  const N = 48;
  const times: string[] = [];
  const acVoltR: number[] = [], acVoltS: number[] = [], acVoltT: number[] = [];
  const acCurrR: number[] = [], acCurrS: number[] = [], acCurrT: number[] = [];
  const acFreq: number[] = [], totalPow: number[] = [];
  for (let i = 0; i < N; i++) {
    const h = Math.floor(i / 2), m = (i % 2) * 30;
    times.push(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`);
    const x = (i - 25) / 9;
    const bell = i < 12 || i > 39 ? 0 : Math.max(0, Math.exp(-x * x));
    const pow = +(peakPow * bell * (1 + (Math.random() - 0.5) * 0.025)).toFixed(3);
    if (pow > 0.01) {
      const v = +(voltBase + (Math.random() - 0.5) * 0.8).toFixed(1);
      acVoltR.push(v);
      acVoltS.push(+(v - 0.3 + (Math.random()-0.5)*0.4).toFixed(1));
      acVoltT.push(+(v + 0.2 + (Math.random()-0.5)*0.4).toFixed(1));
      const curr = +(pow / 3 / (voltBase / 1000)).toFixed(3);
      acCurrR.push(curr);
      acCurrS.push(+(curr * (1+(Math.random()-0.5)*0.02)).toFixed(3));
      acCurrT.push(+(curr * (1+(Math.random()-0.5)*0.02)).toFixed(3));
      acFreq.push(+(50.01 + (Math.random()-0.5)*0.04).toFixed(2));
    } else {
      acVoltR.push(0); acVoltS.push(0); acVoltT.push(0);
      acCurrR.push(0); acCurrS.push(0); acCurrT.push(0);
      acFreq.push(0);
    }
    totalPow.push(pow);
  }
  return { times, acVoltR, acVoltS, acVoltT, acCurrR, acCurrS, acCurrT, acFreq, totalPow };
}

const DETAIL: Record<string, InvDetail> = {
  "300004301216100030": {
    deviceType: "Inverter", regCode: "300004301216100030", model: "SUN-8K-G05", nominalPower: "8 kW",
    swVersion: "V4.1.0.2", hwVersion: "V1.0",
    dcChannels: [
      { ch: "PV1", v: "316.4 V", a: "4.18 A", w: "1322 W" },
      { ch: "PV2", v: "312.7 V", a: "4.12 A", w: "1288 W" },
      { ch: "PV3", v: "0 V",     a: "0 A",    w: "0 W" },
      { ch: "PV4", v: "0 V",     a: "0 A",    w: "0 W" },
    ],
    acPhases: [
      { ph: "Phase A", v: "232.1 V", a: "3.75 A", w: "870 W" },
      { ph: "Phase B", v: "231.8 V", a: "3.74 A", w: "868 W" },
      { ph: "Phase C", v: "232.5 V", a: "3.76 A", w: "872 W" },
    ],
    totalPower: "2.62 kW", dailyProd: "1.40 kWh", totalProd: "3,241.8 kWh",
    gridFreq: "50.01 Hz", gridVoltRS: "402.1 V", gridVoltST: "401.7 V", gridVoltRT: "402.8 V",
    mppt: [
      { ch: "MPPT1", v: "780 V", a: "0.50 A", totalW: "420.00 W" },
      { ch: "MPPT2", v: "711 V", a: "0.50 A", totalW: "420.00 W" },
      { ch: "MPPT3", v: "762 V", a: "0.50 A", totalW: "400.00 W" },
      { ch: "MPPT4", v: "709 V", a: "0.50 A", totalW: "400.00 W" },
      { ch: "MPPT5", v: "763 V", a: "0.48 A", totalW: "390.00 W" },
    ],
    envTemp: "52.10 °C", dcDcTemp: "55.90 °C",
    unitHotTime: "10385.60 h", antiReverseFlow: "0",
    inverterStatus: "Grid-connected", schedulingStatus: "0",
    history: [
      { label: "03/31", value: 12.4 }, { label: "04/01", value: 14.2 }, { label: "04/02", value: 11.8 },
      { label: "04/03", value: 13.5 }, { label: "04/04", value: 15.1 }, { label: "04/05", value: 9.3 },
      { label: "04/06", value: 10.7 }, { label: "04/07", value: 14.9 }, { label: "04/08", value: 16.2 },
      { label: "04/09", value: 13.8 }, { label: "04/10", value: 12.1 }, { label: "04/11", value: 11.5 },
      { label: "04/12", value: 10.2 }, { label: "04/13", value: 1.4 },
    ],
    series: makeSeries(2.62, 232.1),
  },
  "300004301216100009": {
    deviceType: "Inverter", regCode: "300004301216100009", model: "SUN-8K-G05", nominalPower: "8 kW",
    swVersion: "V4.1.0.2", hwVersion: "V1.0",
    dcChannels: [
      { ch: "PV1", v: "318.2 V", a: "4.22 A", w: "1343 W" },
      { ch: "PV2", v: "315.1 V", a: "4.18 A", w: "1317 W" },
      { ch: "PV3", v: "0 V",     a: "0 A",    w: "0 W" },
      { ch: "PV4", v: "0 V",     a: "0 A",    w: "0 W" },
    ],
    acPhases: [
      { ph: "Phase A", v: "232.4 V", a: "3.79 A", w: "883 W" },
      { ph: "Phase B", v: "231.9 V", a: "3.77 A", w: "875 W" },
      { ph: "Phase C", v: "232.8 V", a: "3.80 A", w: "888 W" },
    ],
    totalPower: "2.65 kW", dailyProd: "1.40 kWh", totalProd: "3,189.5 kWh",
    gridFreq: "50.01 Hz", gridVoltRS: "402.5 V", gridVoltST: "401.9 V", gridVoltRT: "403.1 V",
    mppt: [
      { ch: "MPPT1", v: "782 V", a: "0.51 A", totalW: "422.00 W" },
      { ch: "MPPT2", v: "714 V", a: "0.50 A", totalW: "418.00 W" },
      { ch: "MPPT3", v: "764 V", a: "0.50 A", totalW: "402.00 W" },
      { ch: "MPPT4", v: "711 V", a: "0.49 A", totalW: "398.00 W" },
      { ch: "MPPT5", v: "765 V", a: "0.48 A", totalW: "390.00 W" },
    ],
    envTemp: "52.40 °C", dcDcTemp: "56.10 °C",
    unitHotTime: "9812.40 h", antiReverseFlow: "0",
    inverterStatus: "Grid-connected", schedulingStatus: "0",
    history: [
      { label: "03/31", value: 12.1 }, { label: "04/01", value: 13.9 }, { label: "04/02", value: 11.4 },
      { label: "04/03", value: 13.2 }, { label: "04/04", value: 14.8 }, { label: "04/05", value: 9.1 },
      { label: "04/06", value: 10.5 }, { label: "04/07", value: 14.6 }, { label: "04/08", value: 15.9 },
      { label: "04/09", value: 13.5 }, { label: "04/10", value: 11.8 }, { label: "04/11", value: 11.2 },
      { label: "04/12", value: 10.0 }, { label: "04/13", value: 1.4 },
    ],
    series: makeSeries(2.65, 232.4),
  },
  "30000938122B100112": {
    deviceType: "Inverter", regCode: "30000938122B100112", model: "SUN-10K-G05", nominalPower: "10 kW",
    swVersion: "V4.1.0.3", hwVersion: "V1.0",
    dcChannels: [
      { ch: "PV1", v: "321.5 V", a: "4.31 A", w: "1386 W" },
      { ch: "PV2", v: "319.0 V", a: "4.28 A", w: "1365 W" },
      { ch: "PV3", v: "0 V",     a: "0 A",    w: "0 W" },
      { ch: "PV4", v: "0 V",     a: "0 A",    w: "0 W" },
    ],
    acPhases: [
      { ph: "Phase A", v: "233.1 V", a: "3.89 A", w: "907 W" },
      { ph: "Phase B", v: "232.6 V", a: "3.87 A", w: "900 W" },
      { ph: "Phase C", v: "233.4 V", a: "3.90 A", w: "913 W" },
    ],
    totalPower: "2.73 kW", dailyProd: "1.40 kWh", totalProd: "2,876.3 kWh",
    gridFreq: "50.02 Hz", gridVoltRS: "403.2 V", gridVoltST: "402.5 V", gridVoltRT: "403.8 V",
    mppt: [
      { ch: "MPPT1", v: "786 V", a: "0.52 A", totalW: "428.00 W" },
      { ch: "MPPT2", v: "718 V", a: "0.51 A", totalW: "422.00 W" },
      { ch: "MPPT3", v: "768 V", a: "0.50 A", totalW: "408.00 W" },
      { ch: "MPPT4", v: "714 V", a: "0.50 A", totalW: "404.00 W" },
      { ch: "MPPT5", v: "768 V", a: "0.49 A", totalW: "396.00 W" },
    ],
    envTemp: "53.20 °C", dcDcTemp: "56.80 °C",
    unitHotTime: "7234.10 h", antiReverseFlow: "0",
    inverterStatus: "Grid-connected", schedulingStatus: "0",
    history: [
      { label: "03/31", value: 11.8 }, { label: "04/01", value: 13.5 }, { label: "04/02", value: 11.1 },
      { label: "04/03", value: 12.9 }, { label: "04/04", value: 14.4 }, { label: "04/05", value: 8.9 },
      { label: "04/06", value: 10.2 }, { label: "04/07", value: 14.2 }, { label: "04/08", value: 15.6 },
      { label: "04/09", value: 13.1 }, { label: "04/10", value: 11.5 }, { label: "04/11", value: 10.9 },
      { label: "04/12", value: 9.7 }, { label: "04/13", value: 1.4 },
    ],
    series: makeSeries(2.73, 233.1),
  },
};

// ── Canvas chart with crosshair tooltip + drag-to-zoom ────────────
interface ChartSeries {
  label: string;
  color: string;
  data: number[];
  yGroup: string;
}

function CanvasChart({
  times, series,
}: {
  times: string[];
  series: ChartSeries[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const overlayRef   = useRef<HTMLCanvasElement>(null); // cursor + selection overlay
  const [zoom, setZoom]         = useState<{ s: number; e: number }>({ s: 0, e: times.length - 1 });
  const [cursorIdx, setCursorIdx] = useState<number | null>(null);
  const dragRef = useRef<{ startX: number; startPx: number } | null>(null);
  const [selRect, setSelRect]   = useState<{ x0: number; x1: number } | null>(null);
  const [dims, setDims]         = useState({ w: 860, h: 280 });

  const PAD = useMemo(() => ({ l: 52, r: 56, t: 20, b: 38 }), []);

  // Measure container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width } = entries[0].contentRect;
      setDims({ w: Math.max(400, Math.floor(width)), h: 280 });
    });
    ro.observe(el);
    setDims({ w: Math.max(400, Math.floor(el.clientWidth)), h: 280 });
    return () => ro.disconnect();
  }, []);

  const chartW = dims.w - PAD.l - PAD.r;
  const chartH = dims.h - PAD.t - PAD.b;

  // Y bounds per group (from visible slice)
  const groupBounds = useMemo(() => {
    const bounds: Record<string, [number, number]> = {};
    for (const s of series) {
      const slice = s.data.slice(zoom.s, zoom.e + 1).filter(v => v > 0);
      if (!slice.length) continue;
      const mn = Math.min(...slice), mx = Math.max(...slice);
      if (!bounds[s.yGroup]) bounds[s.yGroup] = [mn, mx];
      else { bounds[s.yGroup][0] = Math.min(bounds[s.yGroup][0], mn); bounds[s.yGroup][1] = Math.max(bounds[s.yGroup][1], mx); }
    }
    for (const g of Object.keys(bounds)) {
      const r = bounds[g][1] - bounds[g][0] || 1;
      bounds[g][0] = Math.max(0, bounds[g][0] - r * 0.12);
      bounds[g][1] = bounds[g][1] + r * 0.12;
    }
    return bounds;
  }, [series, zoom]);

  const idxToX = useCallback((idx: number) => {
    const n = zoom.e - zoom.s;
    return PAD.l + ((idx - zoom.s) / n) * chartW;
  }, [zoom, PAD.l, chartW]);

  const xToIdx = useCallback((px: number) => {
    const n = zoom.e - zoom.s;
    return Math.round(zoom.s + Math.max(0, Math.min(1, (px - PAD.l) / chartW)) * n);
  }, [zoom, PAD.l, chartW]);

  const valToY = useCallback((v: number, grp: string) => {
    const [mn, mx] = groupBounds[grp] ?? [0, 1];
    return PAD.t + (1 - (v - mn) / (mx - mn)) * chartH;
  }, [groupBounds, PAD.t, chartH]);

  // ── Draw main chart ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = dims.w * dpr;
    canvas.height = dims.h * dpr;
    canvas.style.width  = `${dims.w}px`;
    canvas.style.height = `${dims.h}px`;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, dims.w, dims.h);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, dims.w, dims.h);

    const n = zoom.e - zoom.s + 1;
    const visibleSlice = (arr: number[]) => arr.slice(zoom.s, zoom.e + 1);

    // Determine axis groups
    const leftGroup  = series[0]?.yGroup ?? "volt";
    const rightGroup = series.find(s => s.yGroup !== leftGroup)?.yGroup;
    const leftBounds  = groupBounds[leftGroup]  ?? [0, 1];
    const rightBounds = rightGroup ? groupBounds[rightGroup] ?? null : null;

    // Y grid + left axis labels
    const YTICKS = 5;
    ctx.font      = "10px system-ui, sans-serif";
    ctx.textAlign = "right";
    for (let i = 0; i <= YTICKS; i++) {
      const frac = i / YTICKS;
      const v    = leftBounds[0] + (leftBounds[1] - leftBounds[0]) * frac;
      const y    = PAD.t + (1 - frac) * chartH;
      ctx.strokeStyle = "rgba(0,0,0,0.05)";
      ctx.lineWidth   = 1;
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + chartW, y); ctx.stroke();
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.fillText(v.toFixed(leftGroup === "freq" ? 2 : leftGroup === "pow" ? 2 : 0), PAD.l - 4, y + 3.5);
    }

    // Right axis labels
    if (rightBounds) {
      ctx.textAlign = "left";
      for (let i = 0; i <= YTICKS; i++) {
        const frac = i / YTICKS;
        const v    = rightBounds[0] + (rightBounds[1] - rightBounds[0]) * frac;
        const y    = PAD.t + (1 - frac) * chartH;
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.fillText(v.toFixed(rightGroup === "pow" ? 2 : 1), PAD.l + chartW + 4, y + 3.5);
      }
    }

    // X axis labels
    const labelStep = Math.max(1, Math.ceil(n / 10));
    ctx.textAlign = "center";
    for (let i = 0; i < n; i += labelStep) {
      const idx = zoom.s + i;
      const x   = idxToX(idx);
      ctx.strokeStyle = "rgba(0,0,0,0.05)";
      ctx.lineWidth   = 1;
      ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, PAD.t + chartH); ctx.stroke();
      ctx.fillStyle   = "rgba(0,0,0,0.38)";
      ctx.fillText(times[idx] ?? "", x, PAD.t + chartH + 14);
    }

    // Draw each series
    for (const s of series) {
      const vals  = visibleSlice(s.data);
      const [mn, mx] = groupBounds[s.yGroup] ?? [0, 1];
      const pts: [number, number][] = vals.map((v, i) => [idxToX(zoom.s + i), PAD.t + (1 - (v - mn) / (mx - mn)) * chartH]);

      // Area fill
      const grad = ctx.createLinearGradient(0, PAD.t, 0, PAD.t + chartH);
      const rgb  = s.color.match(/[\d.]+/g)?.slice(0,3).join(",") ?? "4,143,255";
      grad.addColorStop(0, `rgba(${rgb},0.18)`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], PAD.t + chartH);
      for (const [x, y] of pts) ctx.lineTo(x, y);
      ctx.lineTo(pts[pts.length-1][0], PAD.t + chartH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Line (smooth bezier)
      ctx.beginPath();
      ctx.strokeStyle = s.color;
      ctx.lineWidth   = 1.6;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i-1], [x1, y1] = pts[i];
        const cpx = (x0 + x1) / 2;
        ctx.bezierCurveTo(cpx, y0, cpx, y1, x1, y1);
      }
      ctx.stroke();
    }

    // Chart border
    ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 1;
    ctx.strokeRect(PAD.l, PAD.t, chartW, chartH);
  }, [series, zoom, groupBounds, dims, idxToX, PAD, chartW, chartH, times]);

  // ── Draw overlay (cursor + selection) ──
  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = dims.w * dpr;
    canvas.height = dims.h * dpr;
    canvas.style.width  = `${dims.w}px`;
    canvas.style.height = `${dims.h}px`;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, dims.w, dims.h);

    // Selection rectangle
    if (selRect) {
      const x0 = Math.min(selRect.x0, selRect.x1);
      const x1 = Math.max(selRect.x0, selRect.x1);
      ctx.fillStyle   = "rgba(4,143,255,0.12)";
      ctx.fillRect(x0, PAD.t, x1 - x0, chartH);
      ctx.strokeStyle = "rgba(4,143,255,0.6)";
      ctx.lineWidth   = 1;
      ctx.strokeRect(x0, PAD.t, x1 - x0, chartH);
    }

    // Crosshair
    if (cursorIdx !== null) {
      const cx = idxToX(cursorIdx);
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth   = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(cx, PAD.t); ctx.lineTo(cx, PAD.t + chartH); ctx.stroke();
      ctx.setLineDash([]);

      // Dots on each series
      for (const s of series) {
        if (cursorIdx < s.data.length) {
          const [mn, mx] = groupBounds[s.yGroup] ?? [0, 1];
          const v  = s.data[cursorIdx];
          const cy = PAD.t + (1 - (v - mn) / (mx - mn)) * chartH;
          ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fillStyle = s.color; ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }

      // Tooltip
      const TW = 230, lineH = 17;
      const TH = 22 + series.length * lineH + 6;
      let tx = cx + 14;
      if (tx + TW > dims.w - PAD.r) tx = cx - TW - 14;
      const ty = PAD.t + 6;

      // Shadow
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur  = 8;
      ctx.fillStyle   = "rgba(28,33,52,0.92)";
      ctx.beginPath();
      ctx.roundRect(tx, ty, TW, TH, 5);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Header: time
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font      = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(times[cursorIdx] ?? "", tx + 10, ty + 15);

      // Series rows
      series.forEach((s, si) => {
        const v  = s.data[cursorIdx];
        const ty2 = ty + 24 + si * lineH;
        const rgb = s.color.match(/[\d.]+/g)?.slice(0,3).join(",") ?? "255,255,255";
        ctx.beginPath(); ctx.arc(tx + 10, ty2 - 3, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${rgb})`; ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        ctx.font      = "10px system-ui, sans-serif";
        ctx.fillText(`${s.label}:`, tx + 19, ty2);
        ctx.textAlign = "right";
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.fillText(v != null ? v.toFixed(v < 10 ? 3 : 1) : "--", tx + TW - 8, ty2);
        ctx.textAlign = "left";
      });
    }
  }, [cursorIdx, selRect, series, groupBounds, dims, idxToX, PAD, chartH, chartW, times]);

  // ── Mouse handlers ──
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = overlayRef.current!.getBoundingClientRect();
    const px   = e.clientX - rect.left;
    if (px < PAD.l || px > PAD.l + chartW) { setCursorIdx(null); return; }
    const idx  = Math.max(zoom.s, Math.min(zoom.e, xToIdx(px)));
    setCursorIdx(idx);
    if (dragRef.current) {
      setSelRect({ x0: dragRef.current.startPx, x1: px });
    }
  }, [zoom, PAD.l, chartW, xToIdx]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = overlayRef.current!.getBoundingClientRect();
    const px   = e.clientX - rect.left;
    if (px < PAD.l || px > PAD.l + chartW) return;
    dragRef.current = { startX: xToIdx(px), startPx: px };
    setSelRect({ x0: px, x1: px });
  }, [PAD.l, chartW, xToIdx]);

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !selRect) { dragRef.current = null; setSelRect(null); return; }
    const rect = overlayRef.current!.getBoundingClientRect();
    const px   = e.clientX - rect.left;
    const endIdx = Math.max(zoom.s, Math.min(zoom.e, xToIdx(px)));
    const s0     = Math.min(dragRef.current.startX, endIdx);
    const s1     = Math.max(dragRef.current.startX, endIdx);
    if (s1 - s0 > 1) setZoom({ s: s0, e: s1 });
    dragRef.current = null;
    setSelRect(null);
  }, [selRect, zoom, xToIdx]);

  const handleDoubleClick = useCallback(() => {
    setZoom({ s: 0, e: times.length - 1 });
  }, [times.length]);

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <canvas ref={canvasRef}    style={{ position: "absolute", top: 0, left: 0, display: "block" }} />
      <canvas ref={overlayRef}
        style={{ position: "absolute", top: 0, left: 0, display: "block", cursor: dragRef.current ? "col-resize" : "crosshair" }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { setCursorIdx(null); if (dragRef.current) { dragRef.current = null; setSelRect(null); } }}
        onDoubleClick={handleDoubleClick}
      />
      <div style={{ height: dims.h }} /> {/* spacer */}
      {/* Zoom hint */}
      <div style={{ fontSize: 10, color: "rgba(0,0,0,0.3)", textAlign: "right", paddingRight: PAD.r, marginTop: 2 }}>
        Drag to zoom · Double-click to reset
      </div>
    </div>
  );
}

// ── Inverter detail panel ──────────────────────────────────────────
function InverterDetailPanel({ device, onClose }: { device: Device; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"Details" | "Alert" | "Architecture" | "Historical Data">("Details");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [histPeriod, setHistPeriod] = useState<"Day" | "Week" | "Month" | "Year" | "Total">("Day");
  const [sysTemplate, setSysTemplate] = useState<"AC Data" | "DC Current" | "DC Voltage" | "DC Current & DC Voltage">("AC Data");
  const [histDate, setHistDate] = useState("2026/04/13");
  const detail = DETAIL[device.sn];

  const toggleSection = (s: string) =>
    setCollapsed(prev => { const n = new Set(prev); n.has(s) ? n.delete(s) : n.add(s); return n; });

  const SectionHeader = ({ id, label, right }: { id: string; label: string; right?: React.ReactNode }) => (
    <div
      onClick={() => toggleSection(id)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 16px", borderBottom: "1px solid rgba(37,43,58,0.08)",
        cursor: "pointer", backgroundColor: "#fafafa", userSelect: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10, color: "#048fff", display: "inline-block", transform: collapsed.has(id) ? "rotate(-90deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(0,0,0,0.75)" }}>{label}</span>
      </div>
      {right && <div onClick={e => e.stopPropagation()}>{right}</div>}
    </div>
  );

  const FieldRow = ({ label, value }: { label: string; value: string }) => (
    <div style={{ display: "flex", padding: "6px 16px", borderBottom: "1px solid rgba(37,43,58,0.04)" }}>
      <span style={{ width: 200, flexShrink: 0, fontSize: 12, color: "rgba(0,0,0,0.45)" }}>{label}</span>
      <span style={{ flex: 1, fontSize: 12, color: "rgba(0,0,0,0.75)" }}>{value}</span>
    </div>
  );

  const SubTable = ({ cols, rows, colWidths }: { cols: string[]; rows: string[][]; colWidths?: string[] }) => (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr>{cols.map((c, i) => (
          <th key={c} style={{ padding: "5px 12px", textAlign: "left", fontWeight: 500, color: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(37,43,58,0.08)", backgroundColor: "#fafafa", fontSize: 11, width: colWidths?.[i] }}>
            {c}
          </th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? "#fff" : "#fafafa" }}>
            {row.map((cell, ci) => <td key={ci} style={{ padding: "5px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.04)" }}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );

  // ── SVG line chart helpers ──────────────────────────────────────
  const buildPath = (vals: number[], minV: number, maxV: number, W: number, H: number, padL: number, padT: number, padB: number) => {
    const range = maxV - minV || 1;
    const pts = vals.map((v, i) => {
      const x = padL + (i / (vals.length - 1)) * W;
      const y = padT + (1 - (v - minV) / range) * H;
      return [x, y] as [number, number];
    });
    // Cubic bezier smooth path
    return pts.map(([x, y], i) => {
      if (i === 0) return `M ${x},${y}`;
      const [px, py] = pts[i - 1];
      const cpx = (px + x) / 2;
      return `C ${cpx},${py} ${cpx},${y} ${x},${y}`;
    }).join(" ");
  };

  const histMax = detail ? Math.max(...detail.history.map(h => h.value)) : 1;

  // series display config
  type SeriesCfg = { key: keyof InvDetail["series"]; label: string; color: string; yGroup: "volt" | "curr" | "pow" | "freq" };
  const SERIES_BY_TEMPLATE: Record<string, SeriesCfg[]> = {
    "AC Data": [
      { key: "acVoltR", label: "AC Voltage R-N(V)", color: "rgb(4,143,255)",   yGroup: "volt" },
      { key: "acVoltS", label: "AC Voltage S-N(V)", color: "rgb(237,51,51)",   yGroup: "volt" },
      { key: "acVoltT", label: "AC Voltage T-N(V)", color: "rgb(158,94,217)",  yGroup: "volt" },
      { key: "acCurrR", label: "AC Current S(A)",   color: "rgb(69,199,69)",   yGroup: "curr" },
      { key: "acCurrS", label: "AC Current T(A)",   color: "rgb(242,182,16)",  yGroup: "curr" },
      { key: "acFreq",  label: "AC Output Frequency(Hz)", color: "rgb(49,191,191)", yGroup: "freq" },
      { key: "totalPow",label: "Total AC Output Power(Active)(kW)", color: "rgb(96,91,244)", yGroup: "pow" },
    ],
    "DC Current": [
      { key: "acCurrR", label: "DC Current 1(A)", color: "rgb(4,143,255)",  yGroup: "curr" },
      { key: "acCurrS", label: "DC Current 2(A)", color: "rgb(237,51,51)", yGroup: "curr" },
    ],
    "DC Voltage": [
      { key: "acVoltR", label: "DC Voltage 1(V)", color: "rgb(4,143,255)",  yGroup: "volt" },
      { key: "acVoltS", label: "DC Voltage 2(V)", color: "rgb(237,51,51)", yGroup: "volt" },
    ],
    "DC Current & DC Voltage": [
      { key: "acCurrR", label: "DC Current 1(A)",  color: "rgb(4,143,255)",  yGroup: "curr" },
      { key: "acCurrS", label: "DC Current 2(A)",  color: "rgb(237,51,51)", yGroup: "curr" },
      { key: "acVoltR", label: "DC Voltage 1(V)",  color: "rgb(242,182,16)", yGroup: "volt" },
      { key: "acVoltS", label: "DC Voltage 2(V)",  color: "rgb(49,191,191)", yGroup: "volt" },
    ],
  };

  const activeSeries = SERIES_BY_TEMPLATE[sysTemplate] ?? SERIES_BY_TEMPLATE["AC Data"];

  const renderLineChart = () => {
    if (!detail) return null;
    const { series } = detail;
    const W = 590, H = 220, padL = 48, padR = 52, padT = 16, padB = 32;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    // compute y bounds per group
    const groupBounds: Record<string, [number, number]> = {};
    for (const s of activeSeries) {
      const vals = series[s.key] as number[];
      const mn = Math.min(...vals), mx = Math.max(...vals);
      if (!groupBounds[s.yGroup]) groupBounds[s.yGroup] = [mn, mx];
      else { groupBounds[s.yGroup][0] = Math.min(groupBounds[s.yGroup][0], mn); groupBounds[s.yGroup][1] = Math.max(groupBounds[s.yGroup][1], mx); }
    }
    // add padding to bounds
    for (const g of Object.keys(groupBounds)) {
      const range = groupBounds[g][1] - groupBounds[g][0] || 1;
      groupBounds[g][0] -= range * 0.05;
      groupBounds[g][1] += range * 0.1;
    }

    // y-axis ticks (left = first group, right = pow/freq)
    const leftGroup = activeSeries[0]?.yGroup ?? "volt";
    const rightGroups = [...new Set(activeSeries.filter(s => s.yGroup !== leftGroup).map(s => s.yGroup))];
    const leftBounds = groupBounds[leftGroup] ?? [0, 1];
    const rightBounds = rightGroups.length ? groupBounds[rightGroups[0]] : null;

    const yTicks = 5;
    const leftTicks = Array.from({ length: yTicks + 1 }, (_, i) => {
      const v = leftBounds[0] + (leftBounds[1] - leftBounds[0]) * (i / yTicks);
      return +v.toFixed(1);
    });

    // X-axis: show every 2 hours
    const timeLabels = series.times.filter((_, i) => i % 4 === 0);
    const timeIndices = series.times.map((_, i) => i).filter(i => i % 4 === 0);

    return (
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", overflow: "visible" }}>
        {/* Grid lines */}
        {leftTicks.map((t, i) => {
          const y = padT + (1 - (t - leftBounds[0]) / (leftBounds[1] - leftBounds[0])) * chartH;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
              <text x={padL - 4} y={y + 4} textAnchor="end" fontSize={9} fill="rgba(0,0,0,0.4)">{t}</text>
            </g>
          );
        })}
        {/* Right y-axis */}
        {rightBounds && Array.from({ length: yTicks + 1 }, (_, i) => {
          const v = rightBounds[0] + (rightBounds[1] - rightBounds[0]) * (i / yTicks);
          const y = padT + (1 - (v - rightBounds[0]) / (rightBounds[1] - rightBounds[0])) * chartH;
          return <text key={i} x={W - padR + 4} y={y + 4} textAnchor="start" fontSize={9} fill="rgba(0,0,0,0.4)">{+v.toFixed(2)}</text>;
        })}
        {/* X-axis labels */}
        {timeIndices.map((idx, i) => {
          const x = padL + (idx / (series.times.length - 1)) * chartW;
          return (
            <g key={i}>
              <line x1={x} y1={padT} x2={x} y2={padT + chartH} stroke="rgba(0,0,0,0.04)" strokeWidth={1} />
              <text x={x} y={H - padB + 14} textAnchor="middle" fontSize={9} fill="rgba(0,0,0,0.4)">{timeLabels[i]}</text>
            </g>
          );
        })}
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + chartH} stroke="rgba(0,0,0,0.12)" strokeWidth={1} />
        <line x1={padL} y1={padT + chartH} x2={W - padR} y2={padT + chartH} stroke="rgba(0,0,0,0.12)" strokeWidth={1} />
        <line x1={W - padR} y1={padT} x2={W - padR} y2={padT + chartH} stroke="rgba(0,0,0,0.12)" strokeWidth={1} />
        {/* Data lines */}
        {activeSeries.map(s => {
          const vals = series[s.key] as number[];
          const bounds = groupBounds[s.yGroup] ?? [0, 1];
          const d = buildPath(vals, bounds[0], bounds[1], chartW, chartH, padL, padT, padB);
          // gradient fill
          const gradId = `grad-${s.key}`;
          return (
            <g key={String(s.key)}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d={d + ` L ${W - padR},${padT + chartH} L ${padL},${padT + chartH} Z`} fill={`url(#${gradId})`} />
              <path d={d} fill="none" stroke={s.color} strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div style={{
      position: "absolute", top: 0, right: 0, bottom: 0,
      width: 680, backgroundColor: "#fff",
      boxShadow: "-4px 0 20px rgba(0,0,0,0.15)",
      display: "flex", flexDirection: "column", zIndex: 50,
      borderLeft: "1px solid rgba(37,43,58,0.1)",
    }}>
      {/* Panel header */}
      <div style={{ padding: "10px 16px 0", borderBottom: "1px solid rgba(37,43,58,0.1)", backgroundColor: "#fff", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: "rgba(0,0,0,0.85)" }}>{device.name} {device.sn}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <StatusBadge status={device.status} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "rgba(0,0,0,0.35)", lineHeight: 1, padding: 4 }}>✕</button>
            <div style={{ fontSize: 11, color: "rgba(0,0,0,0.35)" }}>{device.updated.replace("\n", " ")}</div>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ display: "flex", marginTop: 8, gap: 0 }}>
          {(["Details", "Alert", "Architecture", "Historical Data"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "7px 14px", fontSize: 12, cursor: "pointer",
              background: "none", border: "none",
              color: activeTab === tab ? "#048fff" : "rgba(0,0,0,0.55)",
              borderBottom: activeTab === tab ? "2px solid #048fff" : "2px solid transparent",
              fontWeight: activeTab === tab ? 500 : 400, whiteSpace: "nowrap",
            }}>{tab}</button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* ─ Details tab ─ */}
        {activeTab === "Details" && detail && (
          <div>
            {/* Basic Information */}
            <SectionHeader id="basic" label="Basic Information" />
            {!collapsed.has("basic") && (
              <div>
                <FieldRow label="Device Type"       value={detail.deviceType} />
                <FieldRow label="Device SN"         value={device.sn} />
                <FieldRow label="Registration Code" value={detail.regCode} />
                <FieldRow label="Device Model"      value={detail.model} />
                <FieldRow label="Nominal Power"     value={detail.nominalPower} />
                <FieldRow label="Plant Name"        value={device.system} />
                <FieldRow label="Parent Device"     value={device.parentDevice} />
              </div>
            )}

            {/* Version Information */}
            <SectionHeader id="version" label="Version Information" />
            {!collapsed.has("version") && (
              <div>
                <FieldRow label="Software Version" value={detail.swVersion} />
                <FieldRow label="Hardware Version" value={detail.hwVersion} />
              </div>
            )}

            {/* Electricity Generation */}
            <SectionHeader id="elec" label="Electricity Generation" />
            {!collapsed.has("elec") && (
              <div>
                <div style={{ padding: "6px 16px 3px", fontSize: 11, fontWeight: 500, color: "rgba(0,0,0,0.45)", backgroundColor: "#f8f9fb" }}>DC Input</div>
                <SubTable cols={["Channel", "Voltage", "Current", "Power"]} rows={detail.dcChannels.map(c => [c.ch, c.v, c.a, c.w])} colWidths={["25%","25%","25%","25%"]} />
                <div style={{ padding: "6px 16px 3px", fontSize: 11, fontWeight: 500, color: "rgba(0,0,0,0.45)", backgroundColor: "#f8f9fb" }}>AC Output</div>
                <SubTable cols={["Phase", "Voltage", "Current", "Power"]} rows={detail.acPhases.map(p => [p.ph, p.v, p.a, p.w])} colWidths={["25%","25%","25%","25%"]} />
                <FieldRow label="Total Active Power" value={detail.totalPower} />
                <FieldRow label="Daily Production"   value={detail.dailyProd} />
                <FieldRow label="Total Production"   value={detail.totalProd} />
              </div>
            )}

            {/* Grid */}
            <SectionHeader id="grid" label="Grid" />
            {!collapsed.has("grid") && (
              <div>
                <FieldRow label="Grid Frequency"   value={detail.gridFreq} />
                <FieldRow label="R-S Line Voltage" value={detail.gridVoltRS} />
                <FieldRow label="S-T Line Voltage" value={detail.gridVoltST} />
                <FieldRow label="R-T Line Voltage" value={detail.gridVoltRT} />
              </div>
            )}

            {/* MPPT Input — 3-column layout matching live site */}
            <SectionHeader id="mppt" label="MPPT Input" />
            {!collapsed.has("mppt") && (
              <div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr>
                      {["MPPT Voltage", "MPPT Current", "Total Input Power MPPT"].map(c => (
                        <th key={c} style={{ padding: "5px 12px", textAlign: "left", fontWeight: 500, color: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(37,43,58,0.08)", backgroundColor: "#fafafa", fontSize: 11 }}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {detail.mppt.map((m, ri) => (
                      <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? "#fff" : "#fafafa" }}>
                        <td style={{ padding: "5px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.04)" }}>{m.v}</td>
                        <td style={{ padding: "5px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.04)" }}>{m.a}</td>
                        <td style={{ padding: "5px 12px", fontSize: 12, color: "rgba(0,0,0,0.65)", borderBottom: "1px solid rgba(37,43,58,0.04)" }}>{m.totalW}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Temperature */}
            <SectionHeader id="temp" label="Temperature" />
            {!collapsed.has("temp") && (
              <div>
                <FieldRow label="Environment Temperature" value={detail.envTemp} />
                <FieldRow label="DC-DC Temperature"       value={detail.dcDcTemp} />
              </div>
            )}

            {/* Other */}
            <SectionHeader id="other" label="Other" />
            {!collapsed.has("other") && (
              <div>
                <FieldRow label="Total Unit Hot Time"      value={detail.unitHotTime} />
                <FieldRow label="Anti-reverse flow enabled" value={detail.antiReverseFlow} />
              </div>
            )}

            {/* State */}
            <SectionHeader id="state" label="State" />
            {!collapsed.has("state") && (
              <div>
                <FieldRow label="Inverter Status"          value={detail.inverterStatus} />
                <FieldRow label="Inverter Scheduling Status" value={detail.schedulingStatus} />
              </div>
            )}
          </div>
        )}

        {/* ─ Alert tab ─ */}
        {activeTab === "Alert" && (
          <div style={{ padding: 16 }}>
            <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(0,0,0,0.35)", fontSize: 13 }}>
              No alerts for this device
            </div>
          </div>
        )}

        {/* ─ Architecture tab ─ */}
        {activeTab === "Architecture" && (
          <div style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
            <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
              {["PV1", "PV2", "PV3", "PV4"].map(pv => (
                <div key={pv} style={{ width: 64, padding: "7px 0", textAlign: "center", border: "1px solid #048fff", borderRadius: 4, fontSize: 11, color: "#048fff", backgroundColor: "rgba(4,143,255,0.05)" }}>{pv}</div>
              ))}
            </div>
            <div style={{ width: 2, height: 24, backgroundColor: "rgba(37,43,58,0.18)" }} />
            <div style={{ width: 240, padding: "12px 0", textAlign: "center", border: "2px solid #048fff", borderRadius: 6, backgroundColor: "rgba(4,143,255,0.05)" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#048fff" }}>{device.name}</div>
              <div style={{ fontSize: 10, color: "rgba(0,0,0,0.45)", marginTop: 3 }}>{device.sn}</div>
              <div style={{ marginTop: 4 }}><StatusBadge status={device.status} /></div>
            </div>
            <div style={{ width: 2, height: 24, backgroundColor: "rgba(37,43,58,0.18)" }} />
            <div style={{ width: 200, padding: "10px 0", textAlign: "center", border: "1px solid rgba(37,43,58,0.25)", borderRadius: 4, backgroundColor: "#fafafa", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
              {device.parentDevice}
            </div>
            <div style={{ width: 2, height: 24, backgroundColor: "rgba(37,43,58,0.18)" }} />
            <div style={{ width: 160, padding: "10px 0", textAlign: "center", border: "1px solid rgba(37,43,58,0.25)", borderRadius: 4, backgroundColor: "#fafafa", fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
              ⚡ Grid
            </div>
          </div>
        )}

        {/* ─ Historical Data tab ─ */}
        {activeTab === "Historical Data" && detail && (
          <div style={{ padding: "12px 16px" }}>

            {/* Period + controls bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {(["Day", "Week", "Month", "Year", "Total"] as const).map(p => (
                <button key={p} onClick={() => setHistPeriod(p)} style={{
                  height: 26, padding: "0 12px", borderRadius: 4, fontSize: 12, cursor: "pointer",
                  border: `1px solid ${histPeriod === p ? "#048fff" : "rgba(37,43,58,0.15)"}`,
                  backgroundColor: histPeriod === p ? "#048fff" : "transparent",
                  color: histPeriod === p ? "#fff" : "rgba(0,0,0,0.65)",
                }}>{p}</button>
              ))}
              <button style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)", backgroundColor: "#fff", marginLeft: 4 }}>
                Select Parameters
              </button>
              <button style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)", backgroundColor: "#fff" }}>
                Export
              </button>
              {/* Date navigation */}
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto" }}>
                <button onClick={() => {}} style={{ width: 24, height: 24, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 3, backgroundColor: "#fff", cursor: "pointer", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>‹</button>
                <span style={{ fontSize: 12, color: "rgba(0,0,0,0.65)", padding: "0 4px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 3, height: 24, lineHeight: "24px" }}>{histDate}</span>
                <button onClick={() => {}} style={{ width: 24, height: 24, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 3, backgroundColor: "#fff", cursor: "pointer", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>›</button>
              </div>
            </div>

            {/* System Template selector */}
            {histPeriod === "Day" && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", marginRight: 4 }}>System Template:</span>
                {(["AC Data", "DC Current", "DC Voltage", "DC Current & DC Voltage"] as const).map(t => (
                  <button key={t} onClick={() => setSysTemplate(t)} style={{
                    height: 24, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 3, fontSize: 11, cursor: "pointer",
                    backgroundColor: sysTemplate === t ? "rgba(4,143,255,0.1)" : "#fff",
                    color: sysTemplate === t ? "#048fff" : "rgba(0,0,0,0.65)",
                    fontWeight: sysTemplate === t ? 500 : 400,
                    outline: sysTemplate === t ? "1px solid #048fff" : "none",
                  }}>{t}</button>
                ))}
                <a href="#" style={{ fontSize: 11, color: "#048fff", marginLeft: 4 }}>How to create my template?</a>
              </div>
            )}

            {/* Line chart */}
            {histPeriod === "Day" ? (
              <div style={{ width: "100%", overflowX: "auto", backgroundColor: "#fff", borderRadius: 4 }}>
                {renderLineChart()}
                {/* Legend */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: "8px 0 4px", fontSize: 11 }}>
                  {activeSeries.map(s => (
                    <div key={String(s.key)} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <div style={{ width: 24, height: 2, backgroundColor: s.color, borderRadius: 1 }} />
                      <span style={{ color: "rgba(0,0,0,0.55)" }}>{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Bar chart for Week/Month/Year/Total */
              <div style={{ width: "100%", overflowX: "auto" }}>
                <svg width={Math.max(620, detail.history.length * 40)} height={200} style={{ display: "block" }}>
                  {[0, 0.25, 0.5, 0.75, 1].map(frac => {
                    const y = 16 + (1 - frac) * 145;
                    const val = (histMax * frac).toFixed(1);
                    return (
                      <g key={frac}>
                        <line x1={44} y1={y} x2={Math.max(620, detail.history.length * 40) - 8} y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
                        <text x={40} y={y + 4} textAnchor="end" fontSize={9} fill="rgba(0,0,0,0.35)">{val}</text>
                      </g>
                    );
                  })}
                  {detail.history.map((h, i) => {
                    const barW = 22;
                    const x = 48 + i * 40 + (40 - barW) / 2;
                    const barH = histMax > 0 ? (h.value / histMax) * 145 : 0;
                    const y = 16 + 145 - barH;
                    return (
                      <g key={i}>
                        <rect x={x} y={y} width={barW} height={barH} fill="#048fff" opacity={0.8} rx={2} />
                        <text x={x + barW / 2} y={180} textAnchor="middle" fontSize={9} fill="rgba(0,0,0,0.4)">{h.label}</text>
                        {h.value > 0 && <text x={x + barW / 2} y={y - 3} textAnchor="middle" fontSize={9} fill="rgba(0,0,0,0.55)">{h.value}</text>}
                      </g>
                    );
                  })}
                  <line x1={44} y1={161} x2={Math.max(620, detail.history.length * 40) - 8} y2={161} stroke="rgba(0,0,0,0.12)" strokeWidth={1} />
                </svg>
              </div>
            )}

            {/* Summary cards */}
            <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
              {[
                { label: "Daily Production", value: detail.dailyProd },
                { label: "Total Production", value: detail.totalProd },
              ].map(item => (
                <div key={item.label} style={{ flex: 1, padding: "10px 14px", backgroundColor: "#f5f6f8", borderRadius: 4 }}>
                  <div style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#048fff" }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────
export default function DevicesPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"list" | "topology">("list");
  const [deviceTab, setDeviceTab] = useState<"Inverter" | "Logger">("Inverter");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [treeOpen, setTreeOpen] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [colWidths, setColWidths] = useState<number[]>(DEFAULT_COL_WIDTHS);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const allDevices = [...INVERTERS, ...LOGGERS];
  const selectedDevice = selectedDeviceId ? allDevices.find(d => d.id === selectedDeviceId) ?? null : null;

  // On first render: scale columns up proportionally to fill available container width
  useLayoutEffect(() => {
    if (!tableContainerRef.current) return;
    const available = tableContainerRef.current.clientWidth;
    const defaultTotal = DEFAULT_COL_WIDTHS.reduce((a, b) => a + b, 0);
    if (available > defaultTotal) {
      const scale = available / defaultTotal;
      setColWidths(DEFAULT_COL_WIDTHS.map(w => Math.round(w * scale)));
    }
  }, []);
  const sideNav = "Devices";
  const sideNavItems = ["Dashboard", "Devices", "Alerts", "About", "Authorizations", "O&MBusiness"] as const;
  const [expandedNav, setExpandedNav] = useState<Set<string>>(new Set());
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
    setExpandedNav(prev => { const n = new Set(prev); n.has(item) ? n.delete(item) : n.add(item); return n; });
  };

  type SortKey = "name" | "dcDiscrete" | "solarPower" | "dailySolar" | "peakHours" | "powerNormalized" | "updated";
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const rawData = deviceTab === "Inverter" ? INVERTERS : LOGGERS;
  const data = (() => {
    if (!sortKey) return rawData;
    const parseNum = (v: string) => parseFloat(v.replace(/[^0-9.-]/g, "")) || 0;
    return [...rawData].sort((a, b) => {
      let va: string | number = 0, vb: string | number = 0;
      if (sortKey === "name")             { va = a.name + a.sn; vb = b.name + b.sn; }
      else if (sortKey === "dcDiscrete")  { va = parseNum(a.dcDiscrete); vb = parseNum(b.dcDiscrete); }
      else if (sortKey === "solarPower")  { va = parseNum(a.solarPower); vb = parseNum(b.solarPower); }
      else if (sortKey === "dailySolar")  { va = parseNum(a.dailySolar); vb = parseNum(b.dailySolar); }
      else if (sortKey === "peakHours")   { va = parseNum(a.peakHours); vb = parseNum(b.peakHours); }
      else if (sortKey === "powerNormalized") { va = parseNum(a.powerNormalized); vb = parseNum(b.powerNormalized); }
      else if (sortKey === "updated")     { va = a.updated; vb = b.updated; }
      const cmp = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  })();

  const toggleSelect = (id: string) => {
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };
  const toggleAll = () => {
    setSelected(prev => prev.size === data.length ? new Set() : new Set(data.map(d => d.id)));
  };

  // ── Column resize ──────────────────────────────────────────────
  const resizeRef = useRef<{ colIdx: number; startX: number; startW: number } | null>(null);

  const onResizeMouseDown = useCallback((e: React.MouseEvent, colIdx: number) => {
    e.preventDefault();
    resizeRef.current = { colIdx, startX: e.clientX, startW: colWidths[colIdx] };

    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const delta = ev.clientX - resizeRef.current.startX;
      const newW = Math.max(60, resizeRef.current.startW + delta);
      setColWidths(prev => { const n = [...prev]; n[resizeRef.current!.colIdx] = newW; return n; });
    };
    const onUp = () => {
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [colWidths]);

  useEffect(() => () => { resizeRef.current = null; }, []);

  // ── Shared styles ──────────────────────────────────────────────
  const thBase: React.CSSProperties = {
    position: "relative", padding: "8px 10px", fontSize: 12, fontWeight: 500,
    color: "rgba(0,0,0,0.65)", textAlign: "left", whiteSpace: "nowrap",
    borderBottom: "1px solid rgba(37,43,58,0.1)", backgroundColor: "#fafafa",
    userSelect: "none",
  };

  const rowBg = (id: string) => {
    if (selected.has(id)) return hoveredId === id ? "rgb(232,244,255)" : "rgb(240,248,255)";
    return hoveredId === id ? "rgb(246,247,249)" : "#fff";
  };

  const td = (id: string): React.CSSProperties => ({
    padding: "10px 10px", fontSize: 12, color: "rgba(0,0,0,0.65)",
    borderBottom: "1px solid rgba(37,43,58,0.06)", whiteSpace: "nowrap",
    backgroundColor: rowBg(id),
  });

  const ResizeHandle = ({ colIdx }: { colIdx: number }) => (
    <div
      onMouseDown={e => onResizeMouseDown(e, colIdx)}
      style={{
        position: "absolute", right: 0, top: 0, bottom: 0, width: 4,
        cursor: "col-resize", zIndex: 1,
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(4,143,255,0.4)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
    />
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f5f6f8", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif", fontSize: 12, color: "rgb(81,85,97)" }}>

      {/* ── Plant sidebar ── */}
      <div style={{ width: 120, flexShrink: 0, backgroundColor: "#fff", borderRight: "1px solid rgba(37,43,58,0.08)", display: "flex", flexDirection: "column" }}>
        <div style={{ position: "relative", width: "100%", height: 80, cursor: "pointer", flexShrink: 0 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#1a3a5c,#2d6a8f)" }} />
          <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.8)" }}>Upload Cover</div>
        </div>
        <div style={{ padding: "6px 10px", fontSize: 11, color: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(37,43,58,0.06)" }}>
          Capacity: 300 kWp
        </div>
        {sideNavItems.map(item => {
          const hasChildren = item in subItems;
          const isExpanded = expandedNav.has(item);
          const isActive = sideNav === item;
          return (
            <div key={item}>
              <button
                onClick={() => {
                  if (item === "Dashboard") { router.push("/plants/1"); return; }
                  if (item === "Devices") return;
                  if (item === "Alerts") { router.push("/plants/1/alerts"); return; }
                  if (hasChildren) { toggleExpand(item); return; }
                }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 12px",
                  background: "none", border: "none", cursor: "pointer", fontSize: 12,
                  color: isActive ? "#048fff" : "rgba(0,0,0,0.65)",
                  borderLeft: isActive ? "3px solid #048fff" : "3px solid transparent",
                  fontWeight: isActive ? 500 : 400, textAlign: "left",
                }}
              >
                {item}
                {hasChildren && (
                  <span style={{ fontSize: 9, marginLeft: "auto", display: "inline-block", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▾</span>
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
        <div style={{ backgroundColor: "#fff", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "0 16px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={() => router.push("/plants")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "rgba(0,0,0,0.45)" }}>
              ← Back to Plant list
            </button>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Devices</span>
            <div style={{ display: "flex" }}>
              {(["list","topology"] as const).map((m, i) => (
                <button key={m} onClick={() => setViewMode(m)} style={{
                  height: 26, padding: "0 12px", fontSize: 12, cursor: "pointer",
                  border: "1px solid rgba(37,43,58,0.15)",
                  borderLeft: i > 0 ? "none" : undefined,
                  borderRadius: i === 0 ? "4px 0 0 4px" : "0 4px 4px 0",
                  background: viewMode === m ? "#048fff" : "#fff",
                  color: viewMode === m ? "#fff" : "rgba(0,0,0,0.65)",
                }}>{m === "list" ? "List Mode" : "Topology Mode"}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input placeholder="Enter device name/SN" style={{ height: 28, width: 220, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, padding: "0 28px 0 8px", fontSize: 12, outline: "none" }} />
              <span style={{ position: "absolute", right: 8, color: "rgba(0,0,0,0.35)", fontSize: 14 }}>🔍</span>
            </div>
            <button style={{ height: 28, padding: "0 14px", border: "none", borderRadius: 4, background: "#048fff", color: "#fff", fontSize: 12, cursor: "pointer" }}>Add</button>
          </div>
        </div>

        {/* Filter + warning row */}
        <div style={{ backgroundColor: "#fff", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            Status <span style={{ fontSize: 10 }}>▾</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgb(250,140,0)" }}>
              <span>⚠</span>
              Whether there is garbled inverter?
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.35)", fontSize: 12 }}>✕</button>
            </div>
            <button style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", gap: 4 }}>
              Export
            </button>
            <button style={{ height: 26, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", gap: 4 }}>
              Refresh
            </button>
          </div>
        </div>

        {/* Body: tree + table */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* Left tree */}
          <div style={{ width: 160, flexShrink: 0, borderRight: "1px solid rgba(37,43,58,0.08)", backgroundColor: "#fff", padding: "8px 0", overflowY: "auto" }}>
            <div onClick={() => setTreeOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", cursor: "pointer", fontSize: 12, color: "#048fff", fontWeight: 500 }}>
              <span style={{ fontSize: 10 }}>{treeOpen ? "▼" : "▶"}</span>
              Xrysavgi(4Devices)
            </div>
          </div>

          {/* Right: tabs + table */}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", backgroundColor: "#fff", position: "relative" }}>

            {/* Tabs */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(37,43,58,0.08)", padding: "0 16px" }}>
              <div style={{ display: "flex" }}>
                {(["Inverter","Logger"] as const).map(tab => (
                  <button key={tab} onClick={() => { setDeviceTab(tab); setSelected(new Set()); }} style={{
                    height: 38, padding: "0 16px", fontSize: 12, cursor: "pointer",
                    background: "none", border: "none",
                    color: deviceTab === tab ? "#048fff" : "rgba(0,0,0,0.55)",
                    borderBottom: deviceTab === tab ? "2px solid #048fff" : "2px solid transparent",
                    fontWeight: deviceTab === tab ? 500 : 400,
                  }}>{tab}</button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button style={{ width: 26, height: 26, border: "1px solid #048fff", borderRadius: 4, background: "#048fff", color: "#fff", cursor: "pointer", fontSize: 14 }}>☰</button>
                <button style={{ width: 26, height: 26, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", color: "rgba(0,0,0,0.45)", cursor: "pointer", fontSize: 13 }}>⊞</button>
              </div>
            </div>

            {/* Table */}
            <div ref={tableContainerRef} style={{ flex: 1, overflowX: "auto", overflowY: "auto" }}>
              {/* width = exact sum so resizing one col never reflows others; container scrolls if wider than viewport */}
              <table style={{ borderCollapse: "collapse", tableLayout: "fixed", width: colWidths.reduce((a,b) => a+b, 0) }}>
                <colgroup>
                  {colWidths.map((w, i) => <col key={i} style={{ width: w }} />)}
                </colgroup>
                <thead>
                  <tr>
                    {/* 0: checkbox — sticky */}
                    <th style={{ ...thBase, position: "sticky", left: 0, zIndex: 3, width: colWidths[0], backgroundColor: "#fafafa" }}>
                      <input type="checkbox" checked={selected.size === data.length && data.length > 0} onChange={toggleAll} style={{ accentColor: "#048fff" }} />
                      <ResizeHandle colIdx={0} />
                    </th>
                    {/* 1: Name/SN — sticky + sortable */}
                    <th style={{ ...thBase, position: "sticky", left: colWidths[0], zIndex: 3, backgroundColor: "#fafafa", borderRight: "1px solid rgba(37,43,58,0.1)" }}>
                      <span onClick={() => handleSort("name")} style={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}>
                        <span style={{ color: sortKey === "name" ? "#048fff" : undefined }}>Name/SN</span>
                        <SortIcon active={sortKey === "name"} dir={sortDir} />
                      </span>
                      <ResizeHandle colIdx={1} />
                    </th>
                    {/* 2: Status */}
                    <th style={thBase}>Status<ResizeHandle colIdx={2} /></th>
                    {/* 3: System */}
                    <th style={thBase}>System<ResizeHandle colIdx={3} /></th>
                    {/* 4: DC Discrete — sortable */}
                    <th style={thBase}>
                      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <span onClick={() => handleSort("dcDiscrete")} style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
                          <span style={{ color: sortKey === "dcDiscrete" ? "#048fff" : undefined }}>DC Discrete</span>
                          <SortIcon active={sortKey === "dcDiscrete"} dir={sortDir} />
                        </span>
                        <InfoTooltip>
                          DC Discrete=Standard Deviation of DC Current of Each Branch/Average Value of DC Current of Each Branch. Default: Data within 2 hours before sunset and after sunrise will be calculated. Please go to inverter editing function to enter module capacity first, if calculation is required.
                        </InfoTooltip>
                      </span>
                      <ResizeHandle colIdx={4} />
                    </th>
                    {/* 5: Solar Power — sortable */}
                    <th style={thBase}>
                      <span onClick={() => handleSort("solarPower")} style={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}>
                        <span style={{ color: sortKey === "solarPower" ? "#048fff" : undefined }}>Solar Power(kW)</span>
                        <SortIcon active={sortKey === "solarPower"} dir={sortDir} />
                      </span>
                      <ResizeHandle colIdx={5} />
                    </th>
                    {/* 6: Performance */}
                    <th style={thBase}>
                      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        Performance
                        <InfoTooltip>
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>Performance</div>
                          <div><span style={{ color: "rgb(82,196,26)", fontWeight: 500 }}>Normal</span>: ≥80% of the maximum peak hour of the inverter under the plant</div>
                          <div><span style={{ color: "rgb(250,140,0)", fontWeight: 500 }}>Low</span>: &lt;80% of the maximum peak hour of the inverter under the plant</div>
                          <div><span style={{ color: "rgb(255,77,79)", fontWeight: 500 }}>Too Low</span>: &lt;50% of the maximum peak hour of the inverter under the plant</div>
                          <div style={{ marginTop: 4 }}>Shutdown: Inverter Peak Hours Today=0</div>
                          <div>Offline inverters are not calculated.</div>
                        </InfoTooltip>
                      </span>
                      <ResizeHandle colIdx={6} />
                    </th>
                    {/* 7: Daily Solar — sortable */}
                    <th style={thBase}>
                      <span onClick={() => handleSort("dailySolar")} style={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}>
                        <span style={{ color: sortKey === "dailySolar" ? "#048fff" : undefined }}>Daily Solar Production(kWh)</span>
                        <SortIcon active={sortKey === "dailySolar"} dir={sortDir} />
                      </span>
                      <ResizeHandle colIdx={7} />
                    </th>
                    {/* 8: Peak Hours — sortable */}
                    <th style={thBase}>
                      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <span onClick={() => handleSort("peakHours")} style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
                          <span style={{ color: sortKey === "peakHours" ? "#048fff" : undefined }}>Peak Hours Today(h)</span>
                          <SortIcon active={sortKey === "peakHours"} dir={sortDir} />
                        </span>
                        <InfoTooltip>
                          Peak Hours Today=Daily Production/Module Capacity.<br/>
                          Please go to inverter editing function to enter module capacity first, if calculation is required.
                        </InfoTooltip>
                      </span>
                      <ResizeHandle colIdx={8} />
                    </th>
                    {/* 9: Power Normalized — sortable */}
                    <th style={thBase}>
                      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <span onClick={() => handleSort("powerNormalized")} style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
                          <span style={{ color: sortKey === "powerNormalized" ? "#048fff" : undefined }}>Power Normalized</span>
                          <SortIcon active={sortKey === "powerNormalized"} dir={sortDir} />
                        </span>
                        <InfoTooltip>
                          Power Normalized = Production Power/Module Capacity.<br/>
                          Please go to inverter editing function to enter module capacity first, if calculation is required.
                        </InfoTooltip>
                      </span>
                      <ResizeHandle colIdx={9} />
                    </th>
                    {/* 10: Module Capacity */}
                    <th style={thBase}>
                      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        Module Capacity(kWp)
                        <InfoTooltip>
                          Please go to inverter editing function to enter the sum of module rated power.
                        </InfoTooltip>
                      </span>
                      <ResizeHandle colIdx={10} />
                    </th>
                    {/* 11: Parent Device */}
                    <th style={thBase}>Parent Device<ResizeHandle colIdx={11} /></th>
                    {/* 12: Parent Device Status */}
                    <th style={thBase}>Parent Device Status<ResizeHandle colIdx={12} /></th>
                    {/* 13: Updated — sortable */}
                    <th style={thBase}>
                      <span onClick={() => handleSort("updated")} style={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}>
                        <span style={{ color: sortKey === "updated" ? "#048fff" : undefined }}>Updated</span>
                        <SortIcon active={sortKey === "updated"} dir={sortDir} />
                      </span>
                      <ResizeHandle colIdx={13} />
                    </th>
                    {/* 14: Operation */}
                    <th style={{ ...thBase, textAlign: "right" }}>Operation</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(d => {
                    const updLines = d.updated.split("\n");
                    const bg = rowBg(d.id);
                    return (
                      <tr
                        key={d.id}
                        onMouseEnter={() => setHoveredId(d.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        {/* sticky checkbox */}
                        <td style={{ ...td(d.id), position: "sticky", left: 0, zIndex: 2, textAlign: "center", backgroundColor: bg }}>
                          <input type="checkbox" checked={selected.has(d.id)} onChange={() => toggleSelect(d.id)} style={{ accentColor: "#048fff" }} />
                        </td>
                        {/* sticky name/sn */}
                        <td
                          onClick={() => setSelectedDeviceId(d.id)}
                          style={{ ...td(d.id), position: "sticky", left: colWidths[0], zIndex: 2, borderRight: "1px solid rgba(37,43,58,0.08)", backgroundColor: bg, cursor: "pointer" }}
                        >
                          <div style={{ fontWeight: 500, color: "rgba(0,0,0,0.75)", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div>
                          <div style={{ fontSize: 11, color: "#048fff", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis" }}>{d.sn}</div>
                        </td>
                        {/* status */}
                        <td style={td(d.id)}><StatusBadge status={d.status} /></td>
                        <td style={{ ...td(d.id), overflow: "hidden", textOverflow: "ellipsis" }}>{d.system}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.dcDiscrete}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.solarPower}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.performance}</td>
                        <td style={td(d.id)}>{d.dailySolar}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.peakHours}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.powerNormalized}</td>
                        <td style={{ ...td(d.id), color: "rgba(0,0,0,0.45)" }}>{d.moduleCapacity}</td>
                        <td style={{ ...td(d.id), color: "#048fff", cursor: "pointer", overflow: "hidden", textOverflow: "ellipsis" }}>{d.parentDevice}</td>
                        <td style={{ ...td(d.id), textAlign: "center" }}>
                          {d.parentStatus === "online" && (
                            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: "50%", border: "2px solid rgb(82,196,26)" }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "rgb(82,196,26)", display: "block" }} />
                            </span>
                          )}
                        </td>
                        <td style={td(d.id)}>
                          <div>{updLines[0]}</div>
                          <div style={{ fontSize: 11, color: "rgba(0,0,0,0.4)", marginTop: 1 }}>{updLines[1]}</div>
                        </td>
                        <td style={{ ...td(d.id), textAlign: "right" }}>
                          <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.45)", fontSize: 14, marginRight: 6 }}>✏</button>
                          <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.45)", fontSize: 14 }}>🗑</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Inverter detail panel */}
            {selectedDevice && (
              <InverterDetailPanel device={selectedDevice} onClose={() => setSelectedDeviceId(null)} />
            )}

            {/* Bottom bar */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", borderTop: "1px solid rgba(37,43,58,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="checkbox" onChange={toggleAll} checked={selected.size === data.length && data.length > 0} style={{ accentColor: "#048fff" }} />
                <span style={{ fontSize: 12, color: "rgba(0,0,0,0.55)" }}>Select All</span>
                <button style={{ height: 24, padding: "0 10px", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, background: "#fff", fontSize: 11, cursor: "pointer", color: "rgba(0,0,0,0.55)" }}>Select Systems in Batch</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "rgba(0,0,0,0.55)" }}>
                <span style={{ width: 24, height: 24, display: "inline-flex", alignItems: "center", justifyContent: "center", backgroundColor: "#048fff", color: "#fff", borderRadius: 4, fontSize: 12 }}>1</span>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, height: 24 }}>
                  <span style={{ padding: "0 8px" }}>50/page</span>
                  <div style={{ display: "flex", flexDirection: "column", borderLeft: "1px solid rgba(37,43,58,0.1)", padding: "0 4px" }}>
                    <span style={{ fontSize: 8, cursor: "pointer" }}>▲</span>
                    <span style={{ fontSize: 8, cursor: "pointer" }}>▼</span>
                  </div>
                </div>
                <span>Go to</span>
                <input defaultValue="1" style={{ width: 36, height: 24, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, textAlign: "center", fontSize: 12, outline: "none" }} />
                <span>Page <b>Total {data.length}</b></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
