# PlantsPage Specification

## Overview
- **Target file:** `src/components/PlantsPage.tsx`
- **Screenshot:** `docs/design-references/plants-page-desktop.png`
- **Interaction model:** click-driven (status filter tabs, sort columns)

## DOM Structure
```
.plants-page
  .page-header
    h2 "Plants"
    .view-toggle (list icon | map icon)
  .toolbar
    .search-bar (text input + search button)
    button "Create a Plant" (primary)
  .status-tabs
    "Total(3)" | " Online(2)" | " Incomplete(0)" | " Offline(0)" | " Partially Offline(1)" | " No Alerts(3)" | " Alerts(0)"
    button "Filter ▾" | Export icon | Refresh | Close
  .plant-list-layout (split: left name list + right data table)
    .name-panel (left)
      table.name-table (checkboxes + plant names + addresses)
    .data-panel (right, scrollable)
      table.data-table (Com, Alerts, Capacity, Solar Power, Power Normalized, Trend, Daily Solar Production, Peak Hours Today, Tag)
  .footer-bar
    "Select All" | "Authorize" | "Add Tag" | "Compare"
    pagination (← 1 → | 50/page | Go to 1 Page Total 3)
```

## Computed Styles

### Page header
- padding: 12px 16px
- display: flex, alignItems: center, justifyContent: space-between
- borderBottom: 1px solid rgba(37,43,58,0.1)
- fontSize: 16px, fontWeight: 600, color: rgb(81,85,97)

### Toolbar row
- padding: 8px 16px
- display: flex, alignItems: center, gap: 8px

### Search input
- height: 32px, padding: 0 8px
- border: 1px solid rgba(37,43,58,0.2), borderRadius: 4px
- fontSize: 12px, width: 200px

### "Create a Plant" button
- height: 32px, padding: 0 12px
- backgroundColor: #048fff, color: #fff
- borderRadius: 4px, fontSize: 12px

### Status filter tabs
- height: 36px, display: flex, alignItems: center
- padding: 0 16px, gap: 4px
- Each tab: height: 28px, padding: 0 12px, borderRadius: 14px
- Default: border: 1px solid rgba(37,43,58,0.15), bg: transparent
- Active: backgroundColor: #048fff, color: #fff

### Plant name table (left panel)
- width: 260px, fixed
- Row height: 52px
- Plant name: fontSize: 13px, fontWeight: 500, color: rgb(81,85,97)
- Address: fontSize: 12px, color: rgba(0,0,0,0.45)

### Data table (right panel)
- Flex: 1, horizontally scrollable
- Header: backgroundColor: rgb(240,241,245), fontWeight: 500, fontSize: 12px
- Row height: 52px, borderBottom: 1px solid rgba(37,43,58,0.06)
- Cell: fontSize: 12px, color: rgb(81,85,97)

### Status indicators
- Online: green dot `rgb(82,196,26)`
- Partially Offline: orange dot `rgb(250,173,20)`
- Offline: red dot `rgb(255,77,79)`

### Trend sparkline
- Small image (48x24px chart image from API)

## Plant Data (mock)
```
Plant 1: TRIKAT, Trikala — 500kWp, Partially Offline, No Alerts, --, --, --, --
Plant 2: Xrysavgi, Xrisavgi Trikalon, 413 36 Trikala, Greece — 300kWp, Online, No Alerts, 0kW, 0%, 1649kWh, 5.5h
Plant 3: ZAPRA DESPOINA, Ελασσόνας - Κοζάνης, 501 50 Neraida, Greece — 399.6kWp, Online, No Alerts, 0kW, 0%, 1700.9kWh, 4.26h
```

## Responsive Behavior
- **Desktop (1440px):** split layout — name list left, data table right
- **Mobile (390px):** single column, name + key stats stacked
