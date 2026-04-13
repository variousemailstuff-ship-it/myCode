"use client";

import { useState, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, FilterIcon, ExportIcon, RefreshIcon } from "./icons";

type StatusFilter =
  | "total"
  | "online"
  | "incomplete"
  | "offline"
  | "partial"
  | "no-alerts"
  | "alerts";

interface Plant {
  id: string;
  name: string;
  address: string;
  status: "online" | "offline" | "partial" | "incomplete";
  alerts: "none" | "has";
  capacity: string;
  solarPower: string;
  powerNormalized: string;
  dailyProduction: string;
  peakHours: string;
  latestAlert: string;
  lastUpdate: string;
  creationDate: string;
  onGridStatus: string;
  thumbColor: string;
  lat: number;
  lng: number;
}

const PLANTS: Plant[] = [
  {
    id: "1",
    name: "TRIKAT",
    address: "Trikala",
    status: "partial",
    alerts: "none",
    capacity: "500kWp",
    solarPower: "--",
    powerNormalized: "--",
    dailyProduction: "--",
    peakHours: "--",
    latestAlert: "--",
    lastUpdate: "21:05:49\n2026/04/12 UTC+03:00",
    creationDate: "2025/01/31",
    onGridStatus: "On-grid",
    thumbColor: "#4a7fa5",
    lat: 39.5533,
    lng: 21.7682,
  },
  {
    id: "2",
    name: "Xrysavgi",
    address: "Xrisavgi Trikalon, 413 36 Trikala, Greece",
    status: "online",
    alerts: "none",
    capacity: "300kWp",
    solarPower: "0kW",
    powerNormalized: "0%",
    dailyProduction: "1649kWh",
    peakHours: "5.5h",
    latestAlert: "--",
    lastUpdate: "21:04:59\n2026/04/12 UTC+03:00",
    creationDate: "2025/12/09",
    onGridStatus: "On-grid",
    thumbColor: "#5a8f6a",
    lat: 39.5150,
    lng: 21.7400,
  },
  {
    id: "3",
    name: "ZAPRA DESPOINA",
    address: "Ελασσόνας - Κοζάνης, 501 50 Neraida, Greece",
    status: "online",
    alerts: "none",
    capacity: "399.6kWp",
    solarPower: "0kW",
    powerNormalized: "0%",
    dailyProduction: "1700.9kWh",
    peakHours: "4.26h",
    latestAlert: "--",
    lastUpdate: "21:06:17\n2026/04/12 UTC+03:00",
    creationDate: "2023/02/17",
    onGridStatus: "On-grid",
    thumbColor: "#7a6fa5",
    lat: 39.8967,
    lng: 22.1833,
  },
];

const STATUS_COLORS: Record<Plant["status"], string> = {
  online: "rgb(82,196,26)",
  offline: "rgb(255,77,79)",
  partial: "rgb(250,173,20)",
  incomplete: "rgb(200,200,200)",
};

const STATUS_LABELS: Record<Plant["status"], string> = {
  online: "Online",
  offline: "Offline",
  partial: "Partially Offline",
  incomplete: "Incomplete",
};

/** Stacked ▲▼ sort icon; active direction highlights in blue */
function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", marginLeft: 3, lineHeight: "5px", verticalAlign: "middle", flexShrink: 0 }}>
      <span style={{ fontSize: 7, color: active && dir === "asc" ? "#048fff" : "rgba(0,0,0,0.28)" }}>▲</span>
      <span style={{ fontSize: 7, color: active && dir === "desc" ? "#048fff" : "rgba(0,0,0,0.28)" }}>▼</span>
    </span>
  );
}

/** Fixed-position tooltip — escapes table overflow clipping */
function InfoTooltip({ children }: { children: React.ReactNode }) {
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const handleEnter = () => {
    if (!iconRef.current) return;
    const r = iconRef.current.getBoundingClientRect();
    const x = Math.max(150, Math.min(r.left + r.width / 2, window.innerWidth - 150));
    setAnchor({ x, y: r.bottom });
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
          position: "fixed", top: anchor.y + 6, left: anchor.x,
          transform: "translateX(-50%)", zIndex: 10000,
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

/** Small solar-panel thumbnail placeholder */
function PlantThumb({ color }: { color: string }) {
  return (
    <div
      style={{
        width: 40,
        height: 28,
        borderRadius: 3,
        backgroundColor: color,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
        <rect x="1" y="5" width="10" height="14" rx="1" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
        <rect x="13" y="5" width="12" height="14" rx="1" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
        <line x1="1" y1="12" x2="11" y2="12" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        <line x1="13" y1="12" x2="25" y2="12" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        <line x1="6" y1="5" x2="6" y2="19" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        <line x1="19" y1="5" x2="19" y2="19" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        <circle cx="13" cy="3" r="2" fill="rgba(255,220,50,0.9)" />
        <line x1="13" y1="1" x2="13" y2="5" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

/** Wifi/antenna icon for Com column */
function WifiIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
      <path d="M9 11.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z" fill={color} />
      <path d="M5.8 9.2C6.8 8.2 7.8 7.7 9 7.7s2.2.5 3.2 1.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M3 6.5C4.7 4.8 6.7 3.9 9 3.9s4.3.9 6 2.6" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M0.5 3.9C2.9 1.5 5.8 0.2 9 0.2s6.1 1.3 8.5 3.7" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Green checkmark for no-alerts state */
function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" fill="rgba(82,196,26,0.12)" stroke="rgb(82,196,26)" strokeWidth="1.2" />
      <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="rgb(82,196,26)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Blue bell-curve / production trend SVG */
function TrendChart() {
  return (
    <svg width="56" height="28" viewBox="0 0 56 28" fill="none">
      <defs>
        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#048fff" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#048fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M2,24 C6,24 8,22 10,18 C12,14 14,8 18,5 C22,2 24,2 28,4 C32,6 34,14 38,18 C42,22 46,24 54,24"
        fill="none"
        stroke="#048fff"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M2,24 C6,24 8,22 10,18 C12,14 14,8 18,5 C22,2 24,2 28,4 C32,6 34,14 38,18 C42,22 46,24 54,24 L54,26 L2,26 Z"
        fill="url(#trendGrad)"
      />
    </svg>
  );
}

const GMAPS_API_KEY = "AIzaSyDZDFA7z6ZdthP6Ef9YY9zej29_fRIl5_U";

const MARKER_COLORS: Record<Plant["status"], string> = {
  online: "#52c41a",
  offline: "#ff4d4f",
  partial: "#faad14",
  incomplete: "#c8c8c8",
};

function PlantMap({ plants }: { plants: Plant[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const initializedRef = useRef(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSatellite, setIsSatellite] = useState(false);

  useEffect(() => {
    if (initializedRef.current) return;

    function initMap() {
      if (!mapRef.current) return;
      initializedRef.current = true;
      setLoading(false);

      const map = new google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: 22.0 },
        zoom: 7,
        mapTypeId: "roadmap",
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          // Hide mountain / terrain labels
          { featureType: "landscape.natural", elementType: "labels", stylers: [{ visibility: "off" }] },
          { featureType: "landscape.natural.terrain", elementType: "labels", stylers: [{ visibility: "off" }] },
          // Hide highway names and shield icons
          { featureType: "road.highway", elementType: "labels", stylers: [{ visibility: "off" }] },
          // Explicitly show city / town names
          { featureType: "administrative.locality", elementType: "labels", stylers: [{ visibility: "on" }] },
          { featureType: "administrative.neighborhood", elementType: "labels", stylers: [{ visibility: "on" }] },
        ],
      });
      mapInstanceRef.current = map;

      plants.forEach((plant) => {
        const color = MARKER_COLORS[plant.status];

        const marker = new google.maps.Marker({
          position: { lat: plant.lat, lng: plant.lng },
          map,
          title: plant.name,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: "#fff",
            strokeWeight: 2,
          },
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `<div style="font-family:sans-serif;font-size:12px;min-width:160px;padding:4px;">
            <div style="font-weight:600;color:#048fff;margin-bottom:4px;">${plant.name}</div>
            <div style="color:rgba(0,0,0,0.55);margin-bottom:6px;font-size:11px;">${plant.address}</div>
            <div style="color:rgba(0,0,0,0.65);margin-bottom:2px;">Capacity: <b>${plant.capacity}</b></div>
            <div style="color:rgba(0,0,0,0.65);margin-bottom:4px;">Daily: <b>${plant.dailyProduction}</b></div>
            <div>
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};margin-right:4px;vertical-align:middle;"></span>
              <span style="color:${color};font-weight:500;">${STATUS_LABELS[plant.status]}</span>
            </div>
          </div>`,
        });

        marker.addListener("click", () => infoWindow.open(map, marker));
      });
    }

    // If Maps API already loaded (e.g. script ran before this component mounted)
    if (typeof google !== "undefined" && google.maps) {
      initMap();
      return;
    }

    // Register global callback — same pattern as the working HTML file
    (window as unknown as Record<string, unknown>)["initMap"] = () => {
      initMap();
    };

    if (!document.getElementById("gmap-script")) {
      const script = document.createElement("script");
      script.id = "gmap-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GMAPS_API_KEY}&callback=initMap&v=weekly`;
      script.defer = true;
      script.onerror = () => setMapError("Failed to load Google Maps. Check API key.");
      document.head.appendChild(script);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mapHeight = "calc(100vh - 180px)";

  return (
    <div style={{ position: "relative", width: "100%", height: mapHeight }}>
      {loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#f0f1f5", zIndex: 5, fontSize: 13, color: "rgba(0,0,0,0.45)" }}>
          Loading map…
        </div>
      )}
      {mapError && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f0f1f5", zIndex: 5, fontSize: 13, color: "#ff4d4f", gap: 8 }}>
          <span>⚠ Map failed to load</span>
          <span style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", maxWidth: 360, textAlign: "center" }}>{mapError}</span>
        </div>
      )}
      {/* Legend */}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          zIndex: 10,
          backgroundColor: "#fff",
          borderRadius: 4,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          padding: "10px 14px",
          fontSize: 12,
          color: "rgb(81,85,97)",
          minWidth: 140,
        }}
      >
        {(
          [
            ["online", "Online"],
            ["partial", "Partially Offline"],
            ["offline", "Offline"],
            ["incomplete", "Incomplete"],
          ] as [Plant["status"], string][]
        ).map(([status, label]) => {
          const count = plants.filter((p) => p.status === status).length;
          return (
            <div key={status} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: MARKER_COLORS[status], flexShrink: 0, display: "inline-block" }} />
              <span style={{ flex: 1 }}>{label}</span>
              <span style={{ fontWeight: 600, color: "#048fff" }}>{count}</span>
            </div>
          );
        })}
      </div>
      {/* Satellite / Roadmap toggle button */}
      {!loading && !mapError && (
        <button
          onClick={() => {
            const next = !isSatellite;
            setIsSatellite(next);
            mapInstanceRef.current?.setMapTypeId(next ? "hybrid" : "roadmap");
          }}
          style={{
            position: "absolute",
            bottom: 24,
            left: 12,
            zIndex: 10,
            height: 32,
            padding: "0 14px",
            backgroundColor: "#fff",
            border: "1px solid rgba(37,43,58,0.2)",
            borderRadius: 4,
            fontSize: 12,
            fontWeight: 500,
            color: isSatellite ? "#048fff" : "rgba(0,0,0,0.65)",
            cursor: "pointer",
            boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
          {isSatellite ? "Road Map" : "Satellite"}
        </button>
      )}

      {/* Map container — must have explicit pixel height for Google Maps to render */}
      <div ref={mapRef} style={{ width: "100%", height: mapHeight }} />
    </div>
  );
}

export default function PlantsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("total");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  type SortKey = "name" | "capacity" | "solarPower" | "dailyProduction" | "peakHours" | "lastUpdate";
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };
  const [capMin, setCapMin] = useState("");
  const [capMax, setCapMax] = useState("");
  const [onGridStatus, setOnGridStatus] = useState<string | null>(null);
  const [plantType, setPlantType] = useState<string | null>(null);
  const [systemType, setSystemType] = useState<string | null>(null);

  // Column widths — index matches colgroup order
  // 0=checkbox, 1=name, 2=com, 3=alerts, 4=capacity, 5=solarPower,
  // 6=powerNorm, 7=trend, 8=dailyProd, 9=peakHours, 10=latestAlert,
  // 11=lastUpdate, 12=creationDate, 13=onGridStatus, 14=tag, 15=operation
  const DEFAULT_COL_WIDTHS_PLANTS = [36, 200, 52, 76, 90, 100, 110, 130, 155, 110, 150, 160, 100, 100, 60, 80];
  const [colWidths, setColWidths] = useState<number[]>(DEFAULT_COL_WIDTHS_PLANTS);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // On first render: scale columns up to fill available width
  useLayoutEffect(() => {
    if (!tableContainerRef.current) return;
    const available = tableContainerRef.current.clientWidth;
    const defaultTotal = DEFAULT_COL_WIDTHS_PLANTS.reduce((a, b) => a + b, 0);
    if (available > defaultTotal) {
      const scale = available / defaultTotal;
      setColWidths(DEFAULT_COL_WIDTHS_PLANTS.map(w => Math.round(w * scale)));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const resizeRef = useRef<{ colIndex: number; startX: number; startWidth: number } | null>(null);

  const onResizeMouseDown = useCallback((e: React.MouseEvent, colIndex: number) => {
    e.preventDefault();
    resizeRef.current = { colIndex, startX: e.clientX, startWidth: colWidths[colIndex] };

    const onMouseMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const delta = ev.clientX - resizeRef.current.startX;
      const newWidth = Math.max(40, resizeRef.current.startWidth + delta);
      setColWidths((prev) => {
        const next = [...prev];
        next[resizeRef.current!.colIndex] = newWidth;
        return next;
      });
    };

    const onMouseUp = () => {
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }, [colWidths]);

  // Clean up on unmount
  useEffect(() => () => {
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  const filterTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "total", label: "Total", count: 3 },
    { key: "online", label: "Online", count: 2 },
    { key: "incomplete", label: "Incomplete", count: 0 },
    { key: "offline", label: "Offline", count: 0 },
    { key: "partial", label: "Partially Offline", count: 1 },
    { key: "no-alerts", label: "No Alerts", count: 3 },
    { key: "alerts", label: "Alerts", count: 0 },
  ];

  const filteredPlants = (() => {
    const list = PLANTS.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (activeFilter === "total") return true;
      if (activeFilter === "online") return p.status === "online";
      if (activeFilter === "offline") return p.status === "offline";
      if (activeFilter === "partial") return p.status === "partial";
      if (activeFilter === "incomplete") return p.status === "incomplete";
      if (activeFilter === "no-alerts") return p.alerts === "none";
      if (activeFilter === "alerts") return p.alerts === "has";
      return true;
    });
    if (!sortKey) return list;
    return [...list].sort((a, b) => {
      const parseNum = (v: string) => parseFloat(v.replace(/[^0-9.-]/g, "")) || 0;
      let va: string | number = 0, vb: string | number = 0;
      if (sortKey === "name")          { va = a.name; vb = b.name; }
      else if (sortKey === "capacity") { va = parseNum(a.capacity); vb = parseNum(b.capacity); }
      else if (sortKey === "solarPower"){ va = parseNum(a.solarPower); vb = parseNum(b.solarPower); }
      else if (sortKey === "dailyProduction"){ va = parseNum(a.dailyProduction); vb = parseNum(b.dailyProduction); }
      else if (sortKey === "peakHours"){ va = parseNum(a.peakHours); vb = parseNum(b.peakHours); }
      else if (sortKey === "lastUpdate"){ va = a.lastUpdate; vb = b.lastUpdate; }
      const cmp = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  })();

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleFavorite(id: string) {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full" style={{ minHeight: "calc(100vh - 44px)" }}>
      {/* Page header */}
      <div
        className="flex items-center justify-between px-4 shrink-0"
        style={{
          height: 48,
          borderBottom: "1px solid rgba(37,43,58,0.1)",
          fontSize: 16,
          fontWeight: 600,
          color: "rgb(81,85,97)",
        }}
      >
        <div className="flex items-center gap-3">
          <span>Plants</span>
          <button
            onClick={() => setViewMode("list")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 16,
              color: viewMode === "list" ? "#048fff" : "rgba(0,0,0,0.35)",
            }}
            title="List view"
          >
            ☰
          </button>
          <button
            onClick={() => setViewMode("map")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 16,
              color: viewMode === "map" ? "#048fff" : "rgba(0,0,0,0.35)",
            }}
            title="Map view"
          >
            🗺
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div
        className="flex items-center gap-2 px-4 shrink-0"
        style={{ height: 44, borderBottom: "1px solid rgba(37,43,58,0.06)" }}
      >
        <div className="relative flex items-center">
          <span className="absolute left-2" style={{ color: "rgba(0,0,0,0.35)" }}>
            <SearchIcon size={13} />
          </span>
          <input
            type="text"
            placeholder="Please enter plant name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              height: 30,
              paddingLeft: 26,
              paddingRight: 8,
              width: 200,
              border: "1px solid rgba(37,43,58,0.2)",
              borderRadius: 4,
              fontSize: 12,
              color: "rgb(81,85,97)",
              outline: "none",
            }}
          />
        </div>
        <button
          className="flex items-center gap-1"
          onClick={() => router.push("/plants/create")}
          style={{
            height: 30,
            padding: "0 10px",
            backgroundColor: "#048fff",
            color: "#fff",
            borderRadius: 4,
            border: "none",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          + Create a Plant
        </button>

      </div>

      {/* Status filter tabs */}
      <div
        className="flex items-center gap-1 px-4 shrink-0 flex-wrap"
        style={{
          minHeight: 44,
          borderBottom: "1px solid rgba(37,43,58,0.08)",
          paddingTop: 6,
          paddingBottom: 6,
        }}
      >
        {filterTabs.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              style={{
                height: 26,
                padding: "0 10px",
                borderRadius: 13,
                border: `1px solid ${active ? "#048fff" : "rgba(37,43,58,0.15)"}`,
                backgroundColor: active ? "#048fff" : "transparent",
                color: active ? "#fff" : "rgba(0,0,0,0.65)",
                fontSize: 12,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s",
              }}
            >
              {tab.label}({tab.count})
            </button>
          );
        })}

        {/* Right-side controls */}
        <div className="ml-auto flex items-center gap-2" style={{ color: "rgba(0,0,0,0.5)" }}>
          {filterOpen ? (
            <button
              onClick={() => setFilterOpen(false)}
              className="flex items-center gap-1"
              style={{
                height: 26,
                padding: "0 8px",
                border: "none",
                background: "none",
                fontSize: 12,
                cursor: "pointer",
                color: "#048fff",
              }}
            >
              Collapse ▲
            </button>
          ) : (
            <button
              onClick={() => setFilterOpen(true)}
              className="flex items-center gap-1"
              style={{
                height: 26,
                padding: "0 8px",
                border: "1px solid rgba(37,43,58,0.15)",
                borderRadius: 4,
                background: "none",
                fontSize: 12,
                cursor: "pointer",
                color: "rgba(0,0,0,0.65)",
              }}
            >
              <FilterIcon size={12} /> Filter
            </button>
          )}
          <button
            style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.5)" }}
            title="Export"
          >
            <ExportIcon size={14} />
          </button>
          <button
            style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.5)" }}
            title="Refresh"
          >
            <RefreshIcon size={14} />
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {filterOpen && (
        <div
          className="shrink-0"
          style={{
            borderBottom: "1px solid rgba(37,43,58,0.1)",
            backgroundColor: "#fff",
            fontSize: 12,
            color: "rgb(81,85,97)",
          }}
        >
          {/* Capacity */}
          <div className="flex items-start" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0, paddingTop: 6 }}>Capacity(kWp):</span>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Minimum kWp"
                  value={capMin}
                  onChange={(e) => setCapMin(e.target.value)}
                  style={{ height: 28, width: 140, border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, padding: "0 8px", fontSize: 12, outline: "none", color: "rgb(81,85,97)" }}
                />
                <span style={{ color: "rgba(0,0,0,0.35)" }}>~</span>
                <input
                  type="text"
                  placeholder="Maximum kWp"
                  value={capMax}
                  onChange={(e) => setCapMax(e.target.value)}
                  style={{ height: 28, width: 140, border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, padding: "0 8px", fontSize: 12, outline: "none", color: "rgb(81,85,97)" }}
                />
              </div>
              <div className="flex items-center gap-3" style={{ color: "#048fff", fontSize: 12 }}>
                {["0 ~ 5kWp", "5 ~ 9kWp", "9 ~ 16kWp", "16 ~ 30kWp", "30 ~ 100kWp", "100 ~ 500kWp", "Above 500kWp"].map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      const parts = r.replace("Above ", "").split(" ~ ");
                      setCapMin(parts[0].replace("kWp", "").trim());
                      setCapMax(parts[1] ? parts[1].replace("kWp", "").trim() : "");
                    }}
                    style={{ background: "none", border: "none", color: "#048fff", cursor: "pointer", fontSize: 12, padding: 0 }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Plant Location */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Plant Location:</span>
            <select
              style={{ height: 28, width: 200, border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, padding: "0 8px", fontSize: 12, color: "rgba(0,0,0,0.45)", outline: "none", backgroundColor: "#fff", cursor: "pointer" }}
              defaultValue=""
            >
              <option value="" disabled>Select Area</option>
              <option value="eu">Europe</option>
              <option value="gr">Greece</option>
            </select>
          </div>

          {/* Follow */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Follow:</span>
            <button
              style={{ background: "none", border: "none", fontSize: 12, color: "#048fff", cursor: "pointer", padding: 0 }}
            >
              Plant I followed
            </button>
          </div>

          {/* Tag */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Tag:</span>
            <span style={{ color: "rgba(0,0,0,0.3)", fontSize: 12 }}></span>
          </div>

          {/* On-grid Status */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>On-grid Status:</span>
            <div className="flex items-center gap-4">
              {["On-grid", "Not on-grid"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setOnGridStatus(onGridStatus === opt ? null : opt)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: 12,
                    cursor: "pointer",
                    padding: 0,
                    color: onGridStatus === opt ? "#048fff" : "rgba(0,0,0,0.65)",
                    fontWeight: onGridStatus === opt ? 500 : 400,
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Plant Type */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Plant Type:</span>
            <div className="flex items-center gap-4">
              {["Residential", "Commercial", "Industrial", "Ground Mounted"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setPlantType(plantType === opt ? null : opt)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: 12,
                    cursor: "pointer",
                    padding: 0,
                    color: plantType === opt ? "#048fff" : "rgba(0,0,0,0.65)",
                    fontWeight: plantType === opt ? 500 : 400,
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* System Type */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>System Type:</span>
            <div className="flex items-center gap-4">
              {["PV + Grid", "PV + Grid + Consumption", "PV + Grid + Consumption + Battery"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSystemType(systemType === opt ? null : opt)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: 12,
                    cursor: "pointer",
                    padding: 0,
                    color: systemType === opt ? "#048fff" : "rgba(0,0,0,0.65)",
                    fontWeight: systemType === opt ? 500 : 400,
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Members */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Members:</span>
            <div className="flex items-center gap-2" style={{ flex: 1 }}>
              <div
                style={{
                  flex: 1,
                  maxWidth: 500,
                  minHeight: 28,
                  border: "1px solid rgba(37,43,58,0.2)",
                  borderRadius: 4,
                  padding: "2px 8px",
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <span style={{ color: "#048fff", fontSize: 12 }}>+Members</span>
              </div>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.35)", fontSize: 16, lineHeight: 1 }}>ⓘ</button>
            </div>
          </div>

          {/* Business */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Business:</span>
            <div className="flex items-center gap-2" style={{ flex: 1 }}>
              <div
                style={{
                  flex: 1,
                  maxWidth: 500,
                  minHeight: 28,
                  border: "1px solid rgba(37,43,58,0.2)",
                  borderRadius: 4,
                  padding: "2px 8px",
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <span style={{ color: "#048fff", fontSize: 12 }}>+Business</span>
              </div>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.35)", fontSize: 16, lineHeight: 1 }}>ⓘ</button>
            </div>
          </div>

          {/* Users */}
          <div className="flex items-center" style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", padding: "10px 16px" }}>
            <span style={{ width: 130, color: "rgba(0,0,0,0.55)", flexShrink: 0 }}>Users:</span>
            <div className="flex items-center gap-2" style={{ flex: 1 }}>
              <div
                style={{
                  flex: 1,
                  maxWidth: 500,
                  minHeight: 28,
                  border: "1px solid rgba(37,43,58,0.2)",
                  borderRadius: 4,
                  padding: "2px 8px",
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <span style={{ color: "#048fff", fontSize: 12 }}>+Users</span>
              </div>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,0,0,0.35)", fontSize: 16, lineHeight: 1 }}>ⓘ</button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2" style={{ padding: "12px 16px 12px 146px" }}>
            <button
              onClick={() => setFilterOpen(false)}
              style={{
                height: 30,
                padding: "0 16px",
                border: "1px solid rgba(37,43,58,0.2)",
                borderRadius: 4,
                background: "#fff",
                fontSize: 12,
                cursor: "pointer",
                color: "rgba(0,0,0,0.65)",
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setCapMin(""); setCapMax("");
                setOnGridStatus(null); setPlantType(null); setSystemType(null);
              }}
              style={{
                height: 30,
                padding: "0 16px",
                border: "1px solid rgba(37,43,58,0.2)",
                borderRadius: 4,
                background: "#fff",
                fontSize: 12,
                cursor: "pointer",
                color: "rgba(0,0,0,0.65)",
              }}
            >
              Reset
            </button>
            <button
              onClick={() => setFilterOpen(false)}
              style={{
                height: 30,
                padding: "0 16px",
                border: "none",
                borderRadius: 4,
                backgroundColor: "#048fff",
                color: "#fff",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* Map view */}
      {viewMode === "map" && <PlantMap plants={filteredPlants} />}

      {/* Main table */}
      {viewMode === "list" && <div ref={tableContainerRef} className="flex-1 overflow-auto">
        <table
          style={{
            borderCollapse: "collapse",
            tableLayout: "fixed",
            width: colWidths.reduce((a, b) => a + b, 0),
          }}
        >
          <colgroup>
            {colWidths.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
          <thead>
            <tr style={{ backgroundColor: "rgb(240,241,245)", position: "sticky", top: 0, zIndex: 3 }}>
              {/* Sticky: checkbox — not resizable */}
              <th
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 4,
                  backgroundColor: "rgb(240,241,245)",
                  padding: "8px 8px 8px 12px",
                  borderBottom: "1px solid rgba(37,43,58,0.1)",
                  borderRight: "1px solid rgba(37,43,58,0.06)",
                }}
              >
                <input
                  type="checkbox"
                  style={{ accentColor: "#048fff", cursor: "pointer" }}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedIds(new Set(filteredPlants.map((p) => p.id)));
                    else setSelectedIds(new Set());
                  }}
                />
              </th>
              {/* Sticky: name */}
              <th
                style={{
                  position: "sticky",
                  left: 36,
                  zIndex: 4,
                  backgroundColor: "rgb(240,241,245)",
                  padding: "8px 12px",
                  textAlign: "left",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "rgba(0,0,0,0.65)",
                  borderBottom: "1px solid rgba(37,43,58,0.1)",
                  borderRight: "1px solid rgba(37,43,58,0.1)",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  userSelect: "none",
                }}
              >
                <div
                  onClick={() => handleSort("name")}
                  style={{ display: "flex", alignItems: "center", cursor: "pointer", userSelect: "none" }}
                >
                  <span style={{ color: sortKey === "name" ? "#048fff" : undefined }}>Name</span>
                  <SortIcon active={sortKey === "name"} dir={sortDir} />
                </div>
                <div
                  onMouseDown={(e) => onResizeMouseDown(e, 1)}
                  style={{ width: 4, height: "100%", minHeight: 20, cursor: "col-resize", position: "absolute", right: 0, top: 0, bottom: 0, zIndex: 5 }}
                />
              </th>
              {/* Scrollable headers */}
              {(
                [
                  [2, "Com"],
                  [3, "Alerts"],
                  [4, "Capacity"],
                  [5, "Solar Power(kW)"],
                  [6, "Power Normalized"],
                  [7, "Trend"],
                  [8, "Daily Solar Production(kWh)"],
                  [9, "Peak Hours Today(h)"],
                  [10, "Latest Open Alert"],
                  [11, "Last update"],
                  [12, "Creation Date"],
                  [13, "On-grid Status"],
                  [14, "Tag"],
                  [15, "Operation"],
                ] as [number, string][]
              ).map(([colIdx, label]) => (
                <th
                  key={label}
                  style={{
                    padding: "8px 12px",
                    textAlign: "left",
                    fontSize: 12,
                    fontWeight: 500,
                    color: "rgba(0,0,0,0.65)",
                    whiteSpace: "nowrap",
                    borderBottom: "1px solid rgba(37,43,58,0.1)",
                    overflow: "hidden",
                    position: "relative",
                    userSelect: "none",
                  }}
                >
                  {(() => {
                    // Map label → sort key
                    const sortMap: Record<string, string> = {
                      "Capacity": "capacity",
                      "Solar Power(kW)": "solarPower",
                      "Daily Solar Production(kWh)": "dailyProduction",
                      "Peak Hours Today(h)": "peakHours",
                      "Last update": "lastUpdate",
                    };
                    const sk = sortMap[label] as typeof sortKey | undefined;
                    const isSort = !!sk;
                    const isActive = sortKey === sk;
                    const inner = label === "Power Normalized" ? (
                      <span style={{ display: "inline-flex", alignItems: "center" }}>
                        {label}
                        <InfoTooltip>
                          Power Normalized = Production Power/Module Capacity. Please go to inverter editing function to enter module capacity first, if calculation is required.
                        </InfoTooltip>
                      </span>
                    ) : (
                      <span style={{ color: isActive ? "#048fff" : undefined }}>{label}</span>
                    );
                    if (!isSort) return inner;
                    return (
                      <span
                        onClick={() => handleSort(sk!)}
                        style={{ display: "inline-flex", alignItems: "center", cursor: "pointer", userSelect: "none" }}
                      >
                        {inner}
                        <SortIcon active={isActive} dir={sortDir} />
                      </span>
                    );
                  })()}
                  {/* Resize handle */}
                  <div
                    onMouseDown={(e) => onResizeMouseDown(e, colIdx)}
                    style={{
                      position: "absolute",
                      right: 0,
                      top: 0,
                      bottom: 0,
                      width: 4,
                      cursor: "col-resize",
                      zIndex: 1,
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(4,143,255,0.4)")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent")}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredPlants.map((plant) => {
              const isHovered = hoveredId === plant.id;
              const isSelected = selectedIds.has(plant.id);
              const rowBg = isSelected
                ? isHovered ? "rgb(232,244,255)" : "rgb(240,248,255)"
                : isHovered ? "rgb(246,247,249)" : "#fff";
              const updateLines = plant.lastUpdate.split("\n");
              return (
                <tr
                  key={plant.id}
                  style={{ borderBottom: "1px solid rgba(37,43,58,0.06)", cursor: "pointer" }}
                  onMouseEnter={() => setHoveredId(plant.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Sticky: checkbox */}
                  <td
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 2,
                      backgroundColor: rowBg,
                      padding: "0 8px 0 12px",
                      borderRight: "1px solid rgba(37,43,58,0.06)",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.has(plant.id)}
                      onChange={() => toggleSelect(plant.id)}
                      style={{ accentColor: "#048fff", cursor: "pointer" }}
                    />
                  </td>
                  {/* Sticky: thumbnail + name + address */}
                  <td
                    style={{
                      position: "sticky",
                      left: 36,
                      zIndex: 2,
                      backgroundColor: rowBg,
                      padding: "8px 12px",
                      borderRight: "1px solid rgba(37,43,58,0.1)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <PlantThumb color={plant.thumbColor} />
                      <div style={{ minWidth: 0 }}>
                        <div
                          onClick={() => router.push(`/plants/${plant.id}`)}
                          style={{
                            fontSize: 12,
                            fontWeight: 500,
                            color: "#048fff",
                            cursor: "pointer",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {plant.name}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "rgba(0,0,0,0.45)",
                            marginTop: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <span style={{ fontSize: 9 }}>📍</span> {plant.address}
                        </div>
                      </div>
                    </div>
                  </td>
                  {/* Com — wifi icon coloured by status */}
                  <td style={{ padding: "12px", backgroundColor: rowBg, verticalAlign: "middle" }}>
                    <WifiIcon color={STATUS_COLORS[plant.status]} />
                  </td>
                  {/* Alerts — checkmark or warning */}
                  <td style={{ padding: "12px", backgroundColor: rowBg, verticalAlign: "middle" }}>
                    {plant.alerts === "has" ? (
                      <span style={{ fontSize: 11, color: "rgb(255,77,79)" }}>⚠ Alerts</span>
                    ) : (
                      <CheckIcon />
                    )}
                  </td>
                  {/* Capacity */}
                  <td style={{ padding: "12px", fontSize: 12, color: "#048fff", cursor: "pointer", backgroundColor: rowBg }}>
                    {plant.capacity}
                  </td>
                  {/* Solar Power */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgb(81,85,97)", backgroundColor: rowBg }}>
                    {plant.solarPower}
                  </td>
                  {/* Power Normalized */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgb(81,85,97)", backgroundColor: rowBg }}>
                    {plant.powerNormalized}
                  </td>
                  {/* Trend sparkline — blue bell curve for online, dash otherwise */}
                  <td style={{ padding: "8px 12px", backgroundColor: rowBg, verticalAlign: "middle" }}>
                    {plant.status === "online" ? (
                      <TrendChart />
                    ) : (
                      <span style={{ color: "rgba(0,0,0,0.25)", fontSize: 12 }}>—</span>
                    )}
                  </td>
                  {/* Daily Production */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgb(81,85,97)", backgroundColor: rowBg }}>
                    {plant.dailyProduction}
                  </td>
                  {/* Peak Hours */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgb(81,85,97)", backgroundColor: rowBg }}>
                    {plant.peakHours}
                  </td>
                  {/* Latest Open Alert */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgba(0,0,0,0.45)", backgroundColor: rowBg }}>
                    {plant.latestAlert}
                  </td>
                  {/* Last update — two lines */}
                  <td style={{ padding: "12px", backgroundColor: rowBg }}>
                    <div style={{ fontSize: 12, color: "rgb(81,85,97)", lineHeight: "18px" }}>
                      {updateLines[0]}
                    </div>
                    {updateLines[1] && (
                      <div style={{ fontSize: 11, color: "rgba(0,0,0,0.45)" }}>{updateLines[1]}</div>
                    )}
                  </td>
                  {/* Creation Date */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgb(81,85,97)", backgroundColor: rowBg }}>
                    {plant.creationDate}
                  </td>
                  {/* On-grid Status */}
                  <td style={{ padding: "12px", backgroundColor: rowBg }}>
                    <span
                      style={{
                        fontSize: 11,
                        color: "rgb(82,196,26)",
                        backgroundColor: "rgba(82,196,26,0.08)",
                        border: "1px solid rgba(82,196,26,0.3)",
                        borderRadius: 10,
                        padding: "2px 8px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {plant.onGridStatus}
                    </span>
                  </td>
                  {/* Tag */}
                  <td style={{ padding: "12px", fontSize: 12, color: "rgba(0,0,0,0.35)", backgroundColor: rowBg }}>
                    —
                  </td>
                  {/* Operation */}
                  <td style={{ padding: "12px", fontSize: 12, backgroundColor: rowBg }}>
                    <div className="flex items-center gap-2">
                      <button
                        title="Favourite"
                        onClick={() => toggleFavorite(plant.id)}
                        style={{
                          color: favorites.has(plant.id) ? "#faad14" : "rgba(0,0,0,0.35)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 15,
                          lineHeight: 1,
                        }}
                      >
                        {favorites.has(plant.id) ? "★" : "☆"}
                      </button>
                      <button
                        title="Edit"
                        style={{ color: "#048fff", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
                      >
                        ✏
                      </button>
                      <button
                        title="Delete"
                        style={{ color: "rgba(0,0,0,0.35)", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>}

      {/* Footer / pagination */}
      <div
        className="flex items-center justify-between px-4 shrink-0"
        style={{
          height: 44,
          borderTop: "1px solid rgba(37,43,58,0.08)",
          fontSize: 12,
          color: "rgba(0,0,0,0.65)",
        }}
      >
        <div className="flex items-center gap-2">
          <button style={{ background: "none", border: "none", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>
            Select All
          </button>
          <button style={{ background: "none", border: "none", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>
            Authorize
          </button>
          <button style={{ background: "none", border: "none", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>
            Add Tag
          </button>
          <button style={{ background: "none", border: "none", fontSize: 12, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}>
            Compare
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button style={{ background: "none", border: "none", color: "rgba(0,0,0,0.3)", cursor: "default", fontSize: 14 }}>
            ‹
          </button>
          <button
            style={{
              width: 26,
              height: 26,
              borderRadius: 4,
              backgroundColor: "#048fff",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            1
          </button>
          <button style={{ background: "none", border: "none", color: "rgba(0,0,0,0.3)", cursor: "default", fontSize: 14 }}>
            ›
          </button>
          <div className="flex items-center gap-1" style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}>
            Go to
            <input
              type="number"
              defaultValue={1}
              style={{
                width: 36,
                height: 24,
                border: "1px solid rgba(37,43,58,0.2)",
                borderRadius: 4,
                textAlign: "center",
                fontSize: 12,
                outline: "none",
                margin: "0 4px",
              }}
            />
            Page Total {filteredPlants.length}
          </div>
        </div>
      </div>
    </div>
  );
}
