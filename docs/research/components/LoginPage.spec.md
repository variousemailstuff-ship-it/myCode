# LoginPage Specification

## Overview
- **Target file:** `src/components/LoginPage.tsx`
- **Screenshot:** `docs/design-references/login-page-desktop.png`
- **Interaction model:** click-driven (tab switch: E-mail / Phone / Username)

## DOM Structure
```
.frame-login (full viewport)
  .loginBG (fixed full-screen white background)
  .loginHead (fixed top bar, 44px)
    .headContent
      .fR (float right — links)
        International dropdown | Download APP | Operation Manual | English dropdown
  .loginBox (fixed centered, 416x507px)
    section.panel (white card)
      .login (padding 32px 32px 40px)
        img.logo-login (SOLARMAN logo)
        .tabBar (E-mail | Phone | Username tabs)
        input[email] with email icon
        input[password] with lock icon + show/hide toggle
        .captcha-placeholder
        .links (Register | Forgot your password?)
        button.Log In
  .bottomPart (fixed bottom bar)
    Official Website | Current Version:V1.11.2 | Chrome58+ | T&Cs | Privacy Policy
```

## Computed Styles

### Body / Background
- backgroundColor: rgb(255, 255, 255) — plain white, no background image

### Top Header (.loginHead)
- position: fixed, top: 0, left: 0, right: 0, zIndex: 1
- height: 44px, padding: 0 48px
- display: block (clearfix layout)
- fontSize: 14px, lineHeight: 36px
- color: rgba(0,0,0,0.45)

### Login Card (.loginBox section.panel)
- position: fixed, centered via top: 50%, left: 50%, transform: translate(-50%, -50%)
- width: 416px, borderRadius: 4px
- border: 1px solid rgba(37,43,58,0.1)
- boxShadow: rgba(0,0,0,0.12) 0px 0px 48px 0px
- backgroundColor: rgb(255,255,255)
- padding (inner .login): 32px 32px 40px

### Logo
- display: block, margin: 0 auto
- maxWidth: 240px (w30x = 30×8px), maxHeight: 40px (h5x)

### Tab Bar (.tabBar)
- display: inline-block, marginTop: 24px, marginBottom: 16px, textAlign: center
- Active tab: color rgb(4,143,255), border-bottom: 2px solid #048fff
- Inactive tab: color rgba(0,0,0,0.45)
- Tab padding: 8px 16px

### Inputs
- width: 100%, height: 40px (sizeL)
- padding-left: 32px (pl4x, for icon space)
- border: 1px solid rgba(37,43,58,0.2), borderRadius: 4px
- backgroundColor: rgb(255,255,255)
- fontSize: 14px, color: rgb(81,85,97)
- Prefix icon: 16px, color rgba(0,0,0,0.45), absolute left: 10px

### Log In Button
- width: 100%, height: 40px, marginTop: 24px
- backgroundColor: #048fff, color: #fff
- borderRadius: 4px, border: none
- fontSize: 14px, fontWeight: 400
- cursor: pointer
- hover: backgroundColor: #0077dd (slightly darker)
- transition: 0.2s cubic-bezier(0.6, 0, 0.4, 1)

### Register / Forgot links row
- display: flex, justifyContent: space-between
- marginTop: 16px, fontSize: 12px
- color: rgba(0,0,0,0.45), link color: #048fff

### Bottom Bar (.bottomPart)
- position: fixed, bottom: 0, left: 0, right: 0
- backgroundColor: rgba(255,255,255,0.4)
- padding: 12px 0, textAlign: center
- fontSize: 12px, color: rgba(0,0,0,0.45)
- Links separated by | dividers

## States & Behaviors

### Tab switching (E-mail / Phone / Username)
- **Trigger:** click on tab
- **Effect:** active tab gets primary blue color + bottom border; input placeholder changes
- **Interaction model:** click-driven, React state

### Password show/hide
- **Trigger:** click eye icon button
- **Effect:** input type toggles between "password" and "text"

## Assets
- Logo: `/images/logo.png`
- Icons: inline SVG or CSS (iconfont — email: envelope, lock: padlock, eye: show/hide)

## Text Content (verbatim)
- Tabs: "E-mail", "Phone", "Username"
- Email placeholder: "E-mail"
- Password placeholder: "Password"
- Links: "Register", "Forgot your password？"
- Button: "Log In"
- Footer: "Official Website" | "Current Version:V1.11.2" | "Chrome58+, Firefox49+ are recommended" | "T&Cs" | "Privacy Policy"
- Top bar: "International", "Download APP", "Operation Manual", "English"

## Responsive Behavior
- **Desktop (1440px):** centered card, full header/footer
- **Mobile (390px):** card width: 90% of viewport, same layout
