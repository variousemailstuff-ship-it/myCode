# SOLARMAN Business — Page Topology

## Pages to Clone

### 1. Login Page (`/login`)
- Full-screen white background
- Fixed top header bar (44px height) — language, download, manual links
- Centered login card (416x507px) — logo, tab bar, form, button
- Fixed bottom footer bar — links, version, browser support

### 2. App Shell (all authenticated pages)
- Fixed left sidebar (collapsed ~60px / expanded ~200px)
  - SOLARMAN logo at top
  - Navigation groups: Dashboard, Monitor, Analysis, O&M, Applications, Management
  - Version number at bottom
  - Collapse toggle button
- Fixed top header (44px) — logo area, To Do, Watchlist, notifications, QR, language, user avatar
- Main content area (right of sidebar, below header)

### 3. Dashboard (`/dashboard`)
- Production Overview card (Today, Monthly, Total, Installed Capacity)
- Historical Production chart (bar chart)
- Fleet Status panel (Total Plants, Online, Offline, Rooftop, Alerts)
- Peak Hour Rankings table
- Power Normalization Rankings table
- Map panel (plant locations)

### 4. Plants Page (`/business/maintain/plant`)
- Page header: "Plants" title + view toggle (list/map)
- Search bar + "Create a Plant" button
- Status filter tabs (Total, Online, Incomplete, Offline, Partially Offline, No Alerts, Alerts)
- Export / Refresh controls
- Data table with columns: Com, Alerts, Capacity, Solar Power, Power Normalized, Trend, Daily Solar Production, Peak Hours Today, Tag
- Left panel: plant name list (with checkboxes)
- Right panel: mini chart per plant row
- Pagination + page size selector

## Layout Architecture
- **Sidebar**: `position: fixed`, left: 0, full height, z-index above content
- **Header**: `position: fixed`, top: 0, left: sidebar-width, right: 0
- **Content**: `padding-left: sidebar-width`, `padding-top: header-height`
- **Sidebar states**: expanded (~200px) / collapsed (~60px), toggle button at bottom
