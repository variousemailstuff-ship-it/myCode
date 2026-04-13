import AppLayout from "@/components/AppLayout";

function Section({ title, children, onEdit }: { title: string; children: React.ReactNode; onEdit?: () => void }) {
  return (
    <div style={{ border: "1px solid rgba(37,43,58,0.1)", borderRadius: 4, marginBottom: 16, overflow: "hidden" }}>
      <div className="flex items-center justify-between" style={{ padding: "10px 16px", backgroundColor: "rgb(248,249,250)", borderBottom: "1px solid rgba(37,43,58,0.08)", fontSize: 13, fontWeight: 500 }}>
        <span>{title}</span>
        {onEdit && <button style={{ color: "#048fff", background: "none", border: "none", cursor: "pointer", fontSize: 12 }}>Edit</button>}
      </div>
      <div style={{ padding: "16px" }}>{children}</div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 mb-3" style={{ fontSize: 13 }}>
      <span style={{ width: 160, color: "rgba(0,0,0,0.45)", flexShrink: 0 }}>{label}</span>
      <span style={{ color: "rgb(81,85,97)" }}>{value || "—"}</span>
    </div>
  );
}

export default function AboutPage() {
  return (
    <AppLayout>
      <div style={{ padding: 16, maxWidth: 900 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "rgb(81,85,97)" }}>xxxhzntnte</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <Section title="Registration Info" onEdit={() => {}}>
              <Field label="Business Type" value="—" />
              <Field label="Business Headquarters" value="—" />
              <Field label="Business Area" value="—" />
              <Field label="Installer/O&M Provider" value="Installation/O&M Provider" />
            </Section>

            <Section title="Message Sending">
              <Field label="No." value="1" />
              <Field label="Enable" value="—" />
              <Field label="e-mail" value="xxxxxxxx" />
            </Section>
          </div>

          <div>
            <Section title="Contact Info" onEdit={() => {}}>
              <Field label="📞 Phone Number" value="xxxxxxxxxxxxxxxx" />
              <Field label="✉ E-mail" value="v.ntente@horizonae.gr" />
            </Section>

            <Section title="LOGO" onEdit={() => {}}>
              <div className="flex items-center justify-center" style={{ width: 100, height: 100, border: "1px dashed rgba(37,43,58,0.2)", borderRadius: 4, color: "rgba(0,0,0,0.35)", fontSize: 12 }}>
                LOGO
              </div>
            </Section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
