interface EmailLayoutProps {
  children: React.ReactNode;
  preview?: string;
}

const PRIMARY = "#1A3C5E";
const ACCENT = "#2E86C1";

export function EmailLayout({ children, preview }: EmailLayoutProps) {
  return (
    <html>
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {preview && <meta name="preview" content={preview} />}
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: "#f4f5f7", fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
        <table width="100%" cellPadding={0} cellSpacing={0} style={{ backgroundColor: "#f4f5f7" }}>
          <tr>
            <td align="center" style={{ padding: "40px 20px" }}>
              <table width="600" cellPadding={0} cellSpacing={0} style={{ maxWidth: "600px", width: "100%", backgroundColor: "#ffffff", borderRadius: "12px", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
                <tr>
                  <td style={{ padding: "32px 40px 0" }}>
                    <table width="100%" cellPadding={0} cellSpacing={0}>
                      <tr>
                        <td>
                          <table cellPadding={0} cellSpacing={0} style={{ display: "inline-block" }}>
                            <tr>
                              <td style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: PRIMARY, textAlign: "center", verticalAlign: "middle", lineHeight: "40px" }}>
                                <span style={{ color: "#ffffff", fontSize: 16, fontWeight: 700, fontFamily: "Inter, sans-serif" }}>KP</span>
                              </td>
                              <td style={{ paddingLeft: 12 }}>
                                <span style={{ fontSize: 16, fontWeight: 600, color: PRIMARY }}>Khata Pro</span>
                                <br />
                                <span style={{ fontSize: 12, color: "#6b7280" }}>खाता प्रो</span>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "24px 40px 32px" }}>
                    {children}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "24px 40px", borderTop: "1px solid #e5e7eb" }}>
                    <table width="100%" cellPadding={0} cellSpacing={0}>
                      <tr>
                        <td style={{ fontSize: 12, color: "#9ca3af", textAlign: "center" }}>
                          <p style={{ margin: "0 0 4px" }}>&copy; {new Date().getFullYear()} Khata Pro &mdash; खाता प्रो</p>
                          <p style={{ margin: 0 }}>Nepal&apos;s NFRS-Compliant Cloud Accounting ERP</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  );
}

export function emailText(text: string, style?: React.CSSProperties) {
  return <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: "24px", color: "#374151", ...style }}>{text}</p>;
}

export function emailHeading(text: string, style?: React.CSSProperties) {
  return <h1 style={{ margin: "0 0 12px", fontSize: 22, fontWeight: 700, color: PRIMARY, ...style }}>{text}</h1>;
}

export function emailButton(href: string, text: string) {
  return (
    <table cellPadding={0} cellSpacing={0} style={{ margin: "24px 0" }}>
      <tr>
        <td style={{ borderRadius: 8, backgroundColor: ACCENT, padding: "12px 32px", textAlign: "center" }}>
          <a href={href} style={{ color: "#ffffff", fontSize: 15, fontWeight: 600, textDecoration: "none", fontFamily: "Inter, sans-serif", display: "inline-block" }}>
            {text}
          </a>
        </td>
      </tr>
    </table>
  );
}

export function emailDivider() {
  return <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "24px 0" }} />;
}
