"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EmailIcon, LockIcon, EyeIcon, EyeOffIcon } from "./icons";

type LoginTab = "email" | "phone" | "username";

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const tabs: { key: LoginTab; label: string }[] = [
    { key: "email", label: "E-mail" },
    { key: "phone", label: "Phone" },
    { key: "username", label: "Username" },
  ];

  const placeholders: Record<LoginTab, string> = {
    email: "E-mail",
    phone: "Phone",
    username: "Username",
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white font-sans text-[12px] text-[rgb(81,85,97)]">
      {/* Top header bar */}
      <div
        className="fixed top-0 left-0 right-0 z-10 flex items-center justify-end px-12"
        style={{ height: 44, fontSize: 14, lineHeight: "36px", color: "rgba(0,0,0,0.45)" }}
      >
        <div className="flex items-center gap-6">
          <button
            className="flex items-center gap-1 hover:text-[#048fff] transition-colors duration-200 cursor-pointer"
            style={{ color: "rgba(0,0,0,0.45)" }}
          >
            <span>🌐</span>
            <span>International</span>
            <span style={{ fontSize: 10 }}>▾</span>
          </button>
          <div
            className="flex items-center gap-1 hover:text-[#048fff] transition-colors duration-200 cursor-pointer"
            style={{ color: "rgba(0,0,0,0.45)" }}
          >
            <span>↓</span>
            <span>Download APP</span>
          </div>
          <a
            href="https://1m29l9z267.k.topthink.com/@solarmanbusiness-web_en/xiaomaishangjiabanWebcaozuoshouce.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-[#048fff] transition-colors duration-200"
            style={{ color: "rgba(0,0,0,0.45)" }}
          >
            <span>📖</span>
            <span>Operation Manual</span>
          </a>
          <button
            className="flex items-center gap-1 hover:text-[#048fff] transition-colors duration-200 cursor-pointer"
            style={{ color: "rgba(0,0,0,0.45)" }}
          >
            <span>🌐</span>
            <span>English</span>
            <span style={{ fontSize: 10 }}>▾</span>
          </button>
        </div>
      </div>

      {/* Centered login card */}
      <div
        className="fixed"
        style={{
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 416,
          zIndex: 5,
        }}
      >
        <section
          className="bg-white"
          style={{
            borderRadius: 4,
            border: "1px solid rgba(37,43,58,0.1)",
            boxShadow: "rgba(0,0,0,0.12) 0px 0px 48px 0px",
          }}
        >
          <div style={{ padding: "32px 32px 40px" }}>
            {/* Logo */}
            <img
              src="/images/logo.png"
              alt="SOLARMAN"
              className="block mx-auto"
              style={{ maxWidth: 240, maxHeight: 40, objectFit: "contain" }}
            />

            {/* Tab bar */}
            <div className="flex justify-center mt-6 mb-4">
              <div
                className="flex"
                style={{
                  borderBottom: "1px solid rgba(37,43,58,0.1)",
                }}
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className="px-4 py-2 text-sm cursor-pointer transition-colors duration-200 relative"
                    style={{
                      fontSize: 13,
                      color: activeTab === tab.key ? "#048fff" : "rgba(0,0,0,0.45)",
                      fontWeight: activeTab === tab.key ? 500 : 400,
                      borderBottom: activeTab === tab.key ? "2px solid #048fff" : "2px solid transparent",
                      marginBottom: -1,
                      background: "none",
                      border: "none",
                      borderBottomWidth: 2,
                      borderBottomStyle: "solid",
                      borderBottomColor: activeTab === tab.key ? "#048fff" : "transparent",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email / Phone / Username input */}
            <div className="relative flex items-center mb-4">
              <span
                className="absolute left-3 flex items-center"
                style={{ color: "rgba(0,0,0,0.45)", zIndex: 1 }}
              >
                <EmailIcon size={16} />
              </span>
              <input
                type={activeTab === "phone" ? "tel" : "text"}
                placeholder={placeholders[activeTab]}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full outline-none"
                style={{
                  height: 40,
                  paddingLeft: 36,
                  paddingRight: 12,
                  border: "1px solid rgba(37,43,58,0.2)",
                  borderRadius: 4,
                  fontSize: 13,
                  color: "rgb(81,85,97)",
                  backgroundColor: "#fff",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#048fff")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(37,43,58,0.2)")}
              />
            </div>

            {/* Password input */}
            <div className="relative flex items-center">
              <span
                className="absolute left-3 flex items-center"
                style={{ color: "rgba(0,0,0,0.45)", zIndex: 1 }}
              >
                <LockIcon size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none"
                style={{
                  height: 40,
                  paddingLeft: 36,
                  paddingRight: 40,
                  border: "1px solid rgba(37,43,58,0.2)",
                  borderRadius: 4,
                  fontSize: 13,
                  color: "rgb(81,85,97)",
                  backgroundColor: "#fff",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#048fff")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(37,43,58,0.2)")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 flex items-center cursor-pointer"
                style={{ color: "rgba(0,0,0,0.45)", background: "none", border: "none" }}
              >
                {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>

            {/* Captcha placeholder */}
            <div
              className="mt-4 flex items-center gap-2 rounded"
              style={{
                height: 40,
                border: "1px solid rgba(37,43,58,0.15)",
                padding: "0 12px",
                fontSize: 12,
                color: "rgba(0,0,0,0.45)",
                backgroundColor: "rgba(240,241,245,0.5)",
              }}
            >
              <div
                className="w-5 h-5 rounded-full border-2 border-[#048fff] flex items-center justify-center"
                style={{ minWidth: 20 }}
              >
                <span style={{ fontSize: 10, color: "#048fff" }}>✓</span>
              </div>
              <span>Verifying...</span>
              <div className="ml-auto flex items-center gap-1">
                <img src="/images/qr.png" alt="" style={{ width: 20, height: 20 }} />
              </div>
            </div>

            {/* Register / Forgot links */}
            <div className="flex justify-between mt-4" style={{ fontSize: 12 }}>
              <a
                href="/reg"
                className="hover:text-[#048fff] transition-colors duration-200"
                style={{ color: "rgba(0,0,0,0.45)" }}
              >
                Register
              </a>
              <a
                href="/rePassword"
                className="hover:text-[#048fff] transition-colors duration-200"
                style={{ color: "rgba(0,0,0,0.45)" }}
              >
                Forgot your password？
              </a>
            </div>

            {/* Log In button */}
            <button
              className="w-full mt-6 font-normal cursor-pointer transition-all duration-200"
              style={{
                height: 40,
                backgroundColor: "#048fff",
                color: "#fff",
                borderRadius: 4,
                border: "none",
                fontSize: 14,
                letterSpacing: "0.02em",
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "#0077dd")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "#048fff")}
              onClick={() => router.push("/dashboard")}
            >
              Log In
            </button>
          </div>
        </section>
      </div>

      {/* Bottom footer bar */}
      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-center gap-1 text-center"
        style={{
          height: 44,
          backgroundColor: "rgba(255,255,255,0.4)",
          fontSize: 12,
          color: "rgba(0,0,0,0.45)",
        }}
      >
        <a
          href="//www.solarman.cn"
          target="_blank"
          rel="noopener noreferrer"
          className="px-1 hover:text-[#048fff] transition-colors duration-200"
          style={{ color: "rgba(0,0,0,0.45)" }}
        >
          Official Website
        </a>
        <span className="opacity-30">|</span>
        <a
          href="/verInfo"
          className="px-1 hover:text-[#048fff] transition-colors duration-200"
          style={{ color: "rgba(0,0,0,0.45)" }}
        >
          Current Version:V1.11.2
        </a>
        <span className="opacity-30">|</span>
        <span className="px-1">Chrome58+, Firefox49+ are recommended</span>
        <span className="opacity-30">|</span>
        <a
          href="https://protocol.solarmanpv.com/SOLARMAN/service_en.html"
          target="_blank"
          rel="noopener noreferrer"
          className="px-1 hover:text-[#048fff] transition-colors duration-200"
          style={{ color: "rgba(0,0,0,0.45)" }}
        >
          T&Cs
        </a>
        <span className="opacity-30">|</span>
        <a
          href="https://protocol.solarmanpv.com/SOLARMAN/app/privacy-policy_en.html"
          target="_blank"
          rel="noopener noreferrer"
          className="px-1 hover:text-[#048fff] transition-colors duration-200"
          style={{ color: "rgba(0,0,0,0.45)" }}
        >
          Privacy Policy
        </a>
      </div>
    </div>
  );
}
