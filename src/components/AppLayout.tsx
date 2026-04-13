"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardIcon,
  MonitorIcon,
  AnalysisIcon,
  OMIcon,
  ApplicationsIcon,
  ManagementIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  BellIcon,
} from "./icons";

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: <DashboardIcon size={16} />,
    href: "/dashboard",
  },
  {
    key: "monitor",
    label: "Monitor",
    icon: <MonitorIcon size={16} />,
    children: [
      { label: "Plants", href: "/plants" },
      { label: "Devices", href: "/devices" },
      { label: "Alerts", href: "/alerts" },
    ],
  },
  {
    key: "analysis",
    label: "Analysis",
    icon: <AnalysisIcon size={16} />,
    children: [
      { label: "Report", href: "/report" },
      { label: "Comparison", href: "/comparison" },
    ],
  },
  {
    key: "om",
    label: "O&M",
    icon: <OMIcon size={16} />,
    children: [
      { label: "Work Order", href: "/work-order" },
      { label: "Plan", href: "/plan" },
      { label: "Maintenance Record", href: "/maintenance" },
    ],
  },
  {
    key: "applications",
    label: "Applications",
    icon: <ApplicationsIcon size={16} />,
    href: "/applications",
  },
  {
    key: "management",
    label: "Management",
    icon: <ManagementIcon size={16} />,
    children: [
      { label: "About", href: "/about" },
      { label: "Dep./Member", href: "/members" },
      { label: "Role", href: "/roles" },
      { label: "Tag Management", href: "/tags" },
      { label: "Template", href: "/template" },
    ],
  },

];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    monitor: true,
    analysis: false,
    om: false,
    management: false,
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const sidebarWidth = sidebarCollapsed ? 60 : 192;

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  function isGroupActive(item: NavItem) {
    if (item.href) return isActive(item.href);
    return item.children?.some((c) => isActive(c.href)) ?? false;
  }

  return (
    <div className="min-h-screen bg-white font-sans text-[12px] text-[rgb(81,85,97)]">
      {/* Sidebar */}
      <aside
        className="fixed top-0 left-0 bottom-0 z-[100] flex flex-col bg-white"
        style={{
          width: sidebarWidth,
          borderRight: "1px solid rgba(37,43,58,0.1)",
          boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
          transition: "width 0.2s cubic-bezier(0.6,0,0.4,1)",
          overflow: "hidden",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center shrink-0"
          style={{
            height: 44,
            borderBottom: "1px solid rgba(37,43,58,0.08)",
            padding: sidebarCollapsed ? "0 12px" : "0 16px",
          }}
        >
          <img
            src="/images/logo.png"
            alt="SOLARMAN"
            style={{
              height: 24,
              objectFit: "contain",
              maxWidth: sidebarCollapsed ? 32 : 140,
              transition: "max-width 0.2s",
            }}
          />
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2">
          {NAV_ITEMS.map((item) => {
            const active = isGroupActive(item);
            const open = expanded[item.key];

            if (item.href) {
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center gap-2 px-4 py-[10px] cursor-pointer transition-all duration-200 no-underline whitespace-nowrap"
                  style={{
                    color: active ? "#048fff" : "rgba(0,0,0,0.75)",
                    backgroundColor: active ? "rgba(4,143,255,0.08)" : "transparent",
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "rgba(4,143,255,0.05)";
                      (e.currentTarget as HTMLAnchorElement).style.color = "#048fff";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "transparent";
                      (e.currentTarget as HTMLAnchorElement).style.color = "rgba(0,0,0,0.75)";
                    }
                  }}
                >
                  <span style={{ color: active ? "#048fff" : "rgba(0,0,0,0.5)", minWidth: 16 }}>
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </Link>
              );
            }

            return (
              <div key={item.key}>
                {/* Group header */}
                <button
                  onClick={() => setExpanded((p) => ({ ...p, [item.key]: !p[item.key] }))}
                  className="w-full flex items-center gap-2 px-4 py-[10px] cursor-pointer transition-all duration-200"
                  style={{
                    color: active ? "#048fff" : "rgba(0,0,0,0.75)",
                    backgroundColor: active && !open ? "rgba(4,143,255,0.05)" : "transparent",
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                    background: "none",
                    border: "none",
                    textAlign: "left",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(4,143,255,0.05)";
                      (e.currentTarget as HTMLButtonElement).style.color = "#048fff";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                      (e.currentTarget as HTMLButtonElement).style.color = "rgba(0,0,0,0.75)";
                    }
                  }}
                >
                  <span style={{ color: active ? "#048fff" : "rgba(0,0,0,0.5)", minWidth: 16 }}>
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      <span style={{ color: "rgba(0,0,0,0.3)", marginLeft: "auto" }}>
                        {open ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />}
                      </span>
                    </>
                  )}
                </button>

                {/* Sub-items */}
                {open && !sidebarCollapsed && (
                  <div>
                    {item.children?.map((child) => {
                      const childActive = isActive(child.href);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="flex items-center transition-all duration-200 no-underline whitespace-nowrap"
                          style={{
                            paddingLeft: 40,
                            paddingRight: 16,
                            paddingTop: 8,
                            paddingBottom: 8,
                            fontSize: 12,
                            color: childActive ? "#048fff" : "rgba(0,0,0,0.65)",
                            backgroundColor: childActive ? "rgba(4,143,255,0.06)" : "transparent",
                            fontWeight: childActive ? 500 : 400,
                          }}
                          onMouseEnter={(e) => {
                            if (!childActive) {
                              (e.currentTarget as HTMLAnchorElement).style.color = "#048fff";
                              (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "rgba(4,143,255,0.04)";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!childActive) {
                              (e.currentTarget as HTMLAnchorElement).style.color = "rgba(0,0,0,0.65)";
                              (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "transparent";
                            }
                          }}
                        >
                          {childActive && (
                            <span
                              className="inline-block rounded-full mr-2"
                              style={{ width: 4, height: 4, backgroundColor: "#048fff", minWidth: 4 }}
                            />
                          )}
                          {!childActive && <span style={{ width: 12, display: "inline-block" }} />}
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Version + collapse */}
        <div
          className="shrink-0 flex flex-col"
          style={{ borderTop: "1px solid rgba(37,43,58,0.08)" }}
        >
          {!sidebarCollapsed && (
            <div
              className="px-4 py-1 text-center"
              style={{ fontSize: 11, color: "rgba(0,0,0,0.3)" }}
            >
              v3.31.18
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed((p) => !p)}
            className="flex items-center justify-center py-2 cursor-pointer hover:bg-gray-50 transition-colors"
            style={{
              background: "none",
              border: "none",
              color: "rgba(0,0,0,0.4)",
              fontSize: 16,
            }}
          >
            {sidebarCollapsed ? "›" : "‹"}
          </button>
        </div>
      </aside>

      {/* Top header */}
      <header
        className="fixed top-0 right-0 z-[99] flex items-center"
        style={{
          left: sidebarWidth,
          height: 44,
          backgroundColor: "rgb(240,241,245)",
          borderBottom: "1px solid rgba(37,43,58,0.1)",
          padding: "0 16px",
          transition: "left 0.2s cubic-bezier(0.6,0,0.4,1)",
        }}
      >
        {/* Left: breadcrumb placeholder */}
        <div className="flex-1 flex items-center gap-2" style={{ fontSize: 13, color: "rgb(81,85,97)" }}>
        </div>

        {/* Right: action icons */}
        <div className="flex items-center gap-4" style={{ color: "rgba(0,0,0,0.65)" }}>
          <button
            className="flex items-center gap-1 cursor-pointer hover:text-[#048fff] transition-colors"
            style={{ background: "none", border: "none", fontSize: 12, color: "rgba(0,0,0,0.65)" }}
          >
            <span>☑</span>
            <span>To Do</span>
          </button>
          <button
            className="cursor-pointer hover:text-[#048fff] transition-colors"
            style={{ background: "none", border: "none", fontSize: 12, color: "rgba(0,0,0,0.65)" }}
          >
            My Watchlist
          </button>
          <button
            className="cursor-pointer hover:text-[#048fff] transition-colors relative"
            style={{ background: "none", border: "none", color: "rgba(0,0,0,0.65)" }}
          >
            <BellIcon size={18} />
          </button>
          <button
            className="cursor-pointer hover:text-[#048fff] transition-colors"
            style={{ background: "none", border: "none", color: "rgba(0,0,0,0.65)", fontSize: 18 }}
          >
            ▤
          </button>
          <div
            className="flex items-center gap-1 cursor-pointer hover:text-[#048fff] transition-colors"
            style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}
          >
            <span>🌐</span>
            <span>International</span>
          </div>
          <div
            className="flex items-center gap-1 cursor-pointer"
            style={{ fontSize: 12, color: "rgba(0,0,0,0.65)" }}
          >
            <span>🌍</span>
            <span>English</span>
            <span style={{ fontSize: 10 }}>▾</span>
          </div>
          <div
            className="w-7 h-7 rounded-full overflow-hidden cursor-pointer flex items-center justify-center"
            style={{ minWidth: 28, backgroundColor: "#048fff" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" fill="rgba(255,255,255,0.9)" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="rgba(255,255,255,0.9)" />
            </svg>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main
        style={{
          marginLeft: sidebarWidth,
          paddingTop: 44,
          minHeight: "100vh",
          transition: "margin-left 0.2s cubic-bezier(0.6,0,0.4,1)",
          backgroundColor: "#fff",
        }}
      >
        {children}
      </main>
    </div>
  );
}
