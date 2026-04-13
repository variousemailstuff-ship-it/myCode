"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const GMAPS_KEY = "AIzaSyDZDFA7z6ZdthP6Ef9YY9zej29_fRIl5_U";

function decimalToDMS(decimal: number): [string, string, string] {
  const abs = Math.abs(decimal);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(2);
  return [String(d), String(m), s];
}

function PlantLocationMap({
  onCoords,
}: {
  onCoords: (lat: number, lng: number) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;

    function initMap() {
      if (!mapRef.current) return;
      initializedRef.current = true;

      const map = new google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: 22.0 },
        zoom: 8,
        mapTypeId: "hybrid",
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        zoomControl: true,
      });
      mapInstanceRef.current = map;

      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();

        // Place or move marker
        if (markerRef.current) {
          markerRef.current.setPosition(e.latLng);
        } else {
          markerRef.current = new google.maps.Marker({
            position: e.latLng,
            map,
            draggable: true,
            icon: {
              url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
            },
          });

          // Allow dragging the marker too
          markerRef.current.addListener("dragend", (ev: google.maps.MapMouseEvent) => {
            if (ev.latLng) onCoords(ev.latLng.lat(), ev.latLng.lng());
          });
        }

        onCoords(lat, lng);
      });
    }

    if (typeof google !== "undefined" && google.maps) {
      initMap();
      return;
    }

    (window as unknown as Record<string, unknown>)["initPlantMap"] = initMap;

    if (!document.getElementById("gmap-script")) {
      const script = document.createElement("script");
      script.id = "gmap-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GMAPS_KEY}&callback=initPlantMap&v=weekly`;
      script.defer = true;
      document.head.appendChild(script);
    } else {
      // Script already loaded by Plants page — wait for google.maps
      const timer = setInterval(() => {
        if (typeof google !== "undefined" && google.maps) {
          clearInterval(timer);
          initMap();
        }
      }, 100);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mapRef} style={{ width: "100%", height: "100%" }} />;
}

const SECTIONS = ["Basic Info", "System Info", "Yield Info", "Owner Info"] as const;
type Section = typeof SECTIONS[number];

function CollapseToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{ background: "none", border: "none", color: "#048fff", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
    >
      Collapse {open ? "▲" : "▼"}
    </button>
  );
}

function SectionHeader({ title, open, onToggle }: { title: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between" style={{ paddingBottom: 12, marginBottom: 20, borderBottom: "1px solid rgba(37,43,58,0.08)" }}>
      <span style={{ fontSize: 16, fontWeight: 600, color: "rgb(81,85,97)" }}>{title}</span>
      <CollapseToggle open={open} onToggle={onToggle} />
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return <div className="flex gap-6" style={{ marginBottom: 20 }}>{children}</div>;
}

function Field({ label, required, half, children }: { label: string; required?: boolean; half?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ flex: half ? "0 0 calc(50% - 12px)" : 1 }}>
      <div style={{ fontSize: 12, color: "rgba(0,0,0,0.65)", marginBottom: 6 }}>
        {required && <span style={{ color: "#ff4d4f", marginRight: 2 }}>*</span>}
        {label}
        {label.endsWith(":") ? "" : " :"}
      </div>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 32,
  border: "1px solid rgba(37,43,58,0.2)",
  borderRadius: 4,
  padding: "0 10px",
  fontSize: 12,
  color: "rgb(81,85,97)",
  outline: "none",
  backgroundColor: "#fff",
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  cursor: "pointer",
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(0,0,0,0.35)'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  paddingRight: 28,
};

export default function CreatePlantPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>("Basic Info");
  const [open, setOpen] = useState<Record<Section, boolean>>({
    "Basic Info": true,
    "System Info": true,
    "Yield Info": true,
    "Owner Info": true,
  });

  // Basic Info state
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [lngD, setLngD] = useState(""); const [lngM, setLngM] = useState(""); const [lngS, setLngS] = useState("");
  const [latD, setLatD] = useState(""); const [latM, setLatM] = useState(""); const [latS, setLatS] = useState("");

  function handleMapCoords(lat: number, lng: number) {
    const [ld, lm, ls] = decimalToDMS(lng);
    const [td, tm, ts] = decimalToDMS(lat);
    setLngD(ld); setLngM(lm); setLngS(ls);
    setLatD(td); setLatM(tm); setLatS(ts);
  }
  const [timezone, setTimezone] = useState("(UTC+03:00) Beirut");

  // System Info state
  const [plantType, setPlantType] = useState("Residential");
  const [systemType, setSystemType] = useState("PV + Grid");
  const [capacity, setCapacity] = useState("");
  const [azimuth, setAzimuth] = useState("");
  const [tiltAngle, setTiltAngle] = useState("");
  const [onGridDate, setOnGridDate] = useState("2026/04/13");

  // Yield Info state
  const [currency, setCurrency] = useState("EUR");
  const [unitPrice, setUnitPrice] = useState("");
  const [subsidy, setSubsidy] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [dailyRepayment, setDailyRepayment] = useState("");

  // Owner Info state
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");

  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "/");

  function toggle(s: Section) {
    setOpen((prev) => ({ ...prev, [s]: !prev[s] }));
  }

  function scrollTo(s: Section) {
    setActiveSection(s);
    document.getElementById(`section-${s}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f6f8", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif" }}>
      {/* Top header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          backgroundColor: "#fff",
          borderBottom: "1px solid rgba(37,43,58,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 32px",
          height: 56,
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 600, color: "rgb(81,85,97)" }}>Create a Plant</span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/plants")}
            style={{ height: 32, padding: "0 16px", border: "1px solid rgba(37,43,58,0.2)", borderRadius: 4, background: "#fff", fontSize: 13, cursor: "pointer", color: "rgba(0,0,0,0.65)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => router.push("/plants")}
            style={{ height: 32, padding: "0 20px", border: "none", borderRadius: 4, backgroundColor: "#048fff", color: "#fff", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
          >
            Save
          </button>
        </div>
      </div>

      <div className="flex" style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px", gap: 0 }}>
        {/* Left nav */}
        <div style={{ width: 160, flexShrink: 0, paddingRight: 24 }}>
          <div style={{ position: "sticky", top: 80 }}>
            {SECTIONS.map((s) => (
              <button
                key={s}
                onClick={() => scrollTo(s)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "right",
                  background: "none",
                  border: "none",
                  fontSize: 13,
                  cursor: "pointer",
                  padding: "8px 0",
                  color: activeSection === s ? "#048fff" : "rgba(0,0,0,0.55)",
                  fontWeight: activeSection === s ? 500 : 400,
                  borderRight: activeSection === s ? "2px solid #048fff" : "2px solid transparent",
                  paddingRight: 12,
                  transition: "all 0.15s",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Form content */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* ── Basic Info ── */}
          <div id="section-Basic Info" style={{ backgroundColor: "#fff", borderRadius: 4, padding: "24px 28px", marginBottom: 16, border: "1px solid rgba(37,43,58,0.08)" }}>
            <SectionHeader title="Basic Info" open={open["Basic Info"]} onToggle={() => toggle("Basic Info")} />
            {open["Basic Info"] && (
              <>
                <FormRow>
                  <Field label="Name" required>
                    <input style={inputStyle} value={name} onChange={e => setName(e.target.value)} placeholder="Plant name" />
                  </Field>
                </FormRow>

                {/* Interactive location map */}
                <div style={{ marginBottom: 20, border: "1px solid rgba(37,43,58,0.15)", borderRadius: 4, overflow: "hidden", height: 220, position: "relative" }}>
                  <PlantLocationMap onCoords={handleMapCoords} />
                  <div style={{ position: "absolute", top: 8, left: 0, right: 0, textAlign: "center", pointerEvents: "none", zIndex: 5 }}>
                    <span style={{ fontSize: 11, color: "#fff", backgroundColor: "rgba(0,0,0,0.45)", borderRadius: 10, padding: "2px 10px" }}>
                      Click on the map to place the plant location
                    </span>
                  </div>
                </div>

                <FormRow>
                  <Field label="District" half>
                    <select style={selectStyle} defaultValue="">
                      <option value="" disabled>Level 1 reg...</option>
                      <option>Thessaly</option>
                      <option>Central Macedonia</option>
                      <option>Western Macedonia</option>
                    </select>
                  </Field>
                  <Field label="Region" half>
                    <select style={selectStyle} defaultValue="">
                      <option value="" disabled>Select region...</option>
                      <option>Trikala</option>
                      <option>Larissa</option>
                      <option>Kozani</option>
                    </select>
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label="Address">
                    <div style={{ display: "flex", gap: 8 }}>
                      <input style={{ ...inputStyle, flex: 1 }} value={address} onChange={e => setAddress(e.target.value)} placeholder="Enter address" />
                      <button
                        style={{ height: 32, padding: "0 12px", backgroundColor: "#ff4d4f", color: "#fff", border: "none", borderRadius: 4, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}
                      >
                        Add Current Location
                      </button>
                    </div>
                  </Field>
                </FormRow>

                {/* Longitude / Latitude */}
                <FormRow>
                  <Field label="Longitude" half>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <input style={{ ...inputStyle, width: 70 }} value={lngD} onChange={e => setLngD(e.target.value)} placeholder="°" />
                      <span style={{ fontSize: 12 }}>°</span>
                      <input style={{ ...inputStyle, width: 60 }} value={lngM} onChange={e => setLngM(e.target.value)} placeholder="′" />
                      <span style={{ fontSize: 12 }}>′</span>
                      <input style={{ ...inputStyle, width: 60 }} value={lngS} onChange={e => setLngS(e.target.value)} placeholder="″" />
                      <span style={{ fontSize: 12 }}>″</span>
                    </div>
                  </Field>
                  <Field label="Latitude" half>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <input style={{ ...inputStyle, width: 70 }} value={latD} onChange={e => setLatD(e.target.value)} placeholder="°" />
                      <span style={{ fontSize: 12 }}>°</span>
                      <input style={{ ...inputStyle, width: 60 }} value={latM} onChange={e => setLatM(e.target.value)} placeholder="′" />
                      <span style={{ fontSize: 12 }}>′</span>
                      <input style={{ ...inputStyle, width: 60 }} value={latS} onChange={e => setLatS(e.target.value)} placeholder="″" />
                      <span style={{ fontSize: 12 }}>″</span>
                    </div>
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label="Time Zone" half>
                    <select style={selectStyle} value={timezone} onChange={e => setTimezone(e.target.value)}>
                      <option>(UTC+00:00) London</option>
                      <option>(UTC+01:00) Paris</option>
                      <option>(UTC+02:00) Athens</option>
                      <option>(UTC+03:00) Beirut</option>
                    </select>
                  </Field>
                  <Field label="Creation Time" half>
                    <div style={{ height: 32, display: "flex", alignItems: "center", fontSize: 12, color: "rgb(81,85,97)", paddingLeft: 2 }}>
                      {today}
                    </div>
                  </Field>
                </FormRow>
              </>
            )}
          </div>

          {/* ── System Info ── */}
          <div id="section-System Info" style={{ backgroundColor: "#fff", borderRadius: 4, padding: "24px 28px", marginBottom: 16, border: "1px solid rgba(37,43,58,0.08)" }}>
            <SectionHeader title="System Info" open={open["System Info"]} onToggle={() => toggle("System Info")} />
            {open["System Info"] && (
              <>
                <FormRow>
                  <Field label="Plant Type" half>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <select style={{ ...selectStyle, width: 140 }} value={plantType} onChange={e => setPlantType(e.target.value)}>
                        <option>Residential</option>
                        <option>Commercial</option>
                        <option>Industrial</option>
                        <option>Ground Mounted</option>
                      </select>
                      <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)" }}>ⓘ</span>
                    </div>
                  </Field>
                  <Field label="System Type" half>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <select style={{ ...selectStyle, width: 160 }} value={systemType} onChange={e => setSystemType(e.target.value)}>
                        <option>PV + Grid</option>
                        <option>PV + Grid + Consumption</option>
                        <option>PV + Grid + Consumption + Battery</option>
                      </select>
                      <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)" }}>ⓘ</span>
                    </div>
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label="* Capacity(kWp)" half>
                    <input style={inputStyle} value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="0.01~100000000" />
                  </Field>
                  <Field label="Azimuth(°)" half>
                    <input style={inputStyle} value={azimuth} onChange={e => setAzimuth(e.target.value)} placeholder="0~360" />
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label="Tilt Angle(°)" half>
                    <input style={inputStyle} value={tiltAngle} onChange={e => setTiltAngle(e.target.value)} placeholder="0~90" />
                  </Field>
                  <Field label="On-grid Date" half>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <input
                        type="text"
                        style={{ ...inputStyle, width: 130 }}
                        value={onGridDate}
                        onChange={e => setOnGridDate(e.target.value)}
                      />
                      <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)", cursor: "pointer" }}>ⓘ</span>
                      <span style={{ fontSize: 14, color: "rgba(0,0,0,0.35)", cursor: "pointer" }}>📅</span>
                    </div>
                  </Field>
                </FormRow>
              </>
            )}
          </div>

          {/* ── Yield Info ── */}
          <div id="section-Yield Info" style={{ backgroundColor: "#fff", borderRadius: 4, padding: "24px 28px", marginBottom: 16, border: "1px solid rgba(37,43,58,0.08)" }}>
            <SectionHeader title="Yield Info" open={open["Yield Info"]} onToggle={() => toggle("Yield Info")} />
            {open["Yield Info"] && (
              <>
                <FormRow>
                  <Field label="* Currency" half>
                    <select style={selectStyle} value={currency} onChange={e => setCurrency(e.target.value)}>
                      <option>EUR</option>
                      <option>USD</option>
                      <option>GBP</option>
                    </select>
                  </Field>
                  <Field label={`Unit Price(${currency}/kWh)`} half>
                    <input style={inputStyle} value={unitPrice} onChange={e => setUnitPrice(e.target.value)} placeholder="0.0001~100000000" />
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label={`Subsidy income(${currency}/kWh)`} half>
                    <input style={inputStyle} value={subsidy} onChange={e => setSubsidy(e.target.value)} placeholder="0.0001~100000000" />
                  </Field>
                  <Field label={`Total Cost(${currency}):`} half>
                    <input style={inputStyle} value={totalCost} onChange={e => setTotalCost(e.target.value)} placeholder="0.01~100000000" />
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label={`Daily repayment(${currency})`} half>
                    <input style={inputStyle} value={dailyRepayment} onChange={e => setDailyRepayment(e.target.value)} placeholder="0.0001~100000000" />
                  </Field>
                  <div style={{ flex: "0 0 calc(50% - 12px)" }} />
                </FormRow>
              </>
            )}
          </div>

          {/* ── Owner Info ── */}
          <div id="section-Owner Info" style={{ backgroundColor: "#fff", borderRadius: 4, padding: "24px 28px", marginBottom: 16, border: "1px solid rgba(37,43,58,0.08)" }}>
            <SectionHeader title="Owner Info" open={open["Owner Info"]} onToggle={() => toggle("Owner Info")} />
            {open["Owner Info"] && (
              <>
                <FormRow>
                  <Field label="Contact Person" half>
                    <input style={inputStyle} value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
                  </Field>
                  <Field label="Phone" half>
                    <input style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} />
                  </Field>
                </FormRow>

                <FormRow>
                  <Field label="Business Name" half>
                    <input style={inputStyle} value={businessName} onChange={e => setBusinessName(e.target.value)} />
                  </Field>
                  <div style={{ flex: "0 0 calc(50% - 12px)" }} />
                </FormRow>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
