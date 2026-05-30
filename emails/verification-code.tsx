import { EmailLayout, emailHeading, emailText, emailDivider } from "./layout";

interface VerificationCodeEmailProps {
  name: string;
  code: string;
}

export default function VerificationCodeEmail({ name, code }: VerificationCodeEmailProps) {
  return (
    <EmailLayout>
      {emailHeading("Verify your email")}
      {emailText(`Hi ${name},`)}
      {emailText("Use the code below to verify your Khata Pro account. This code expires in 30 minutes.")}
      <table cellPadding={0} cellSpacing={0} style={{ margin: "24px 0", width: "100%" }}>
        <tr>
          <td style={{ backgroundColor: "#f3f4f6", borderRadius: 8, padding: "20px", textAlign: "center" }}>
            <span
              style={{
                fontSize: 36,
                fontWeight: 700,
                letterSpacing: "8px",
                fontFamily: "'SF Mono', 'Fira Code', monospace",
                color: "#1A3C5E",
              }}
            >
              {code}
            </span>
          </td>
        </tr>
      </table>
      {emailText("If you did not create an account, please ignore this email.")}
      {emailDivider()}
      {emailText("Khata Pro — Accounting for Nepal", { fontSize: 13, color: "#9ca3af", textAlign: "center" as const })}
    </EmailLayout>
  );
}
