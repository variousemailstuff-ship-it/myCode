# AppLayout Specification

## Overview
- **Target file:** `src/components/AppLayout.tsx`
- **Screenshot:** `docs/design-references/plants-page-desktop.png`
- **Interaction model:** click-driven (sidebar collapse, nav expand/collapse)

## DOM Structure
```
AppLayout
  aside.sidebar (fixed left, full height)
    .logo-area (SOLARMAN logo + collapse button)
    nav
      NavGroup: Dashboard (link)
      NavGroup: Monitor (button → Plants, Devices, Alerts)
      NavGroup: Analysis (button → Report, Comparison)
      NavGroup: O&M (button → Work Order, Plan, Maintenance Record)
      NavGroup: Applications (link)
      NavGroup: Management (button → About, Company Structure...)
    .version "v3.31.18"
    button.collapse-toggle
  header.topbar (fixed top, left: sidebar-width, right: 0)
    .left — breadcrumb / page title
    .right — To Do, Watchlist, notifications bell, QR icon, language, user avatar
  main.content (margin-left: sidebar-width, padding-top: header-height)
    {children}
```

## Computed Styles

### Sidebar
- position: fixed, top: 0, left: 0, bottom: 0
- width: 192px (expanded), ~60px (collapsed)
- backgroundColor: rgb(255,255,255)
- borderRight: 1px solid rgba(37,43,58,0.1)
- boxShadow: 2px 0 8px rgba(0,0,0,0.05)
- zIndex: 100
- transition: width 0.2s cubic-bezier(0.6,0,0.4,1)

### Sidebar Logo area
- height: 44px, display: flex, alignItems: center
- padding: 0 16px
- borderBottom: 1px solid rgba(37,43,58,0.1)

### Nav Items (top level)
- display: flex, alignItems: center
- padding: 10px 16px
- fontSize: 13px, color: rgba(0,0,0,0.8)
- cursor: pointer
- hover: backgroundColor: rgba(4,143,255,0.08), color: #048fff
- transition: 0.2s cubic-bezier(0.6,0,0.4,1)
- Icon: 16px, marginRight: 8px

### Active Nav Item
- color: rgb(4,143,255) — primary blue
- fontWeight: 500

### Sub-nav items (children links)
- paddingLeft: 40px, fontSize: 12px
- color: rgba(0,0,0,0.65)
- Active: color: #048fff

### Top Header
- position: fixed, top: 0, left: 192px, right: 0
- height: 44px, display: flex, alignItems: center
- backgroundColor: rgb(240,241,245)
- borderBottom: 1px solid rgba(37,43,58,0.1)
- padding: 0 16px
- zIndex: 99
- fontSize: 14px, color: rgb(81,85,97)

### Header right icons
- marginLeft: 16px, cursor: pointer
- fontSize: 18px (icon size)
- color: rgba(0,0,0,0.65)
- hover: color: #048fff

### Content area
- marginLeft: 192px, paddingTop: 44px
- minHeight: 100vh
- backgroundColor: rgb(255,255,255)

## Navigation structure
- **Dashboard** → `/dashboard`
- **Monitor** (expandable)
  - Plants → `/business/maintain/plant`
  - Devices → `/business/maintain/device`
  - Alerts → `/business/maintain/alarm`
- **Analysis** (expandable)
  - Report → `/analysis/report`
  - Comparison → `/analysis/contrast`
- **O&M** (expandable)
  - Work Order → `/business/OM/order`
  - Plan → `/business/OM/plan`
  - Maintenance Record → `/business/OM/maintenance`
- **Applications** → `/application`
- **Management** (expandable)
  - About → `/manage/provider`
  - Dep./Member → `/manage/groupMember`
  - Role → `/manage/roles`
  - Tag Management → `/manage/tag`
  - Template → `/manage/template`

## Responsive Behavior
- **Desktop:** full sidebar at 192px
- **Mobile:** sidebar hidden (hamburger trigger)
