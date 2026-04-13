export default function EmptyState({ message = "No Data Available", children }: { message?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4" style={{ color: "rgba(0,0,0,0.35)" }}>
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
        <rect x="10" y="20" width="60" height="45" rx="3" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.4"/>
        <line x1="10" y1="32" x2="70" y2="32" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
        <rect x="20" y="40" width="40" height="4" rx="2" fill="currentColor" opacity="0.2"/>
        <rect x="20" y="50" width="28" height="4" rx="2" fill="currentColor" opacity="0.2"/>
        <circle cx="40" cy="65" r="0" fill="none"/>
      </svg>
      <span style={{ fontSize: 13 }}>{message}</span>
      {children}
    </div>
  );
}
