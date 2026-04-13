# SOLARMAN Business — Design Tokens

## Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `#048fff` | Buttons, active states, links |
| `--text-primary` | `rgb(81, 85, 97)` | Body text |
| `--text-secondary` | `rgba(0, 0, 0, 0.45)` | Muted text, footer |
| `--bg-panel` | `rgb(255, 255, 255)` | Cards, panels |
| `--bg-content` | `rgb(255, 255, 255)` | Page background |
| `--bg-desktop` | `rgb(240, 241, 245)` | Modal headers, sidebar bg |
| `--border-sub` | `rgba(37, 43, 58, 0.1)` | Subtle borders |
| `--shadow-panel` | `rgba(0, 0, 0, 0.12) 0px 0px 48px 0px` | Login card shadow |
| `--shadow-modal` | `rgba(0, 0, 0, 0.2) 0px 8px 40px 0px` | Modal shadow |
| `--overlay` | `rgba(0, 0, 0, 0.4)` | Modal overlay |

## Sidebar Colors (from nav)
| Token | Value |
|-------|-------|
| Sidebar bg | Dark navy (from screenshot) ~`#1a2035` |
| Sidebar active item bg | `#048fff` (primary blue) |
| Sidebar text | `rgba(255,255,255,0.7)` |
| Sidebar active text | `#fff` |

## Typography
| Usage | Font | Size | Weight | Line-height |
|-------|------|------|--------|-------------|
| Body | `"PingFang SC", "Microsoft YaHei", sans-serif` | `12px` | `400` | `18px` |
| Header bar | `"Segoe UI", Tahoma, Geneva, Verdana, "Microsoft YaHei", Arial, sans-serif` | `14px` | `400` | `36px` |
| Form inputs | `"PingFang SC", "Microsoft YaHei", sans-serif` | `14px` | `400` | - |
| Icons | `iconfont` (custom icon font) | variable | - | - |

## Spacing Scale (inferred from 4px base)
`4px, 8px, 12px, 16px, 24px, 32px, 40px, 48px`

## Border Radius
- Cards / panels: `4px`
- Inputs: `4px` (light)
- Buttons: `4px`

## Transitions
- Fast: `0.2s cubic-bezier(0.6, 0, 0.4, 1)`
- Modal: `0.5s cubic-bezier(0.6, 0, 0.4, 1)`
- Default: `all` (from `.tra-fast`)

## Assets
- Logo: `/images/logo.png`
- Favicon: `/seo/favicon.png`
- User avatar placeholder: `/images/userFace.svg`
- QR code: `/images/qr.png`
