import { EmailLayout, emailHeading, emailText, emailButton, emailDivider } from "./layout";
import { APP_NAME } from "@/lib/constants";

interface PasswordResetEmailProps {
  name: string;
  resetUrl: string;
}

export function PasswordResetEmail({ name, resetUrl }: PasswordResetEmailProps) {
  return (
    <EmailLayout preview="Reset your Khata Pro password">
      {emailHeading("Reset Your Password")}
      {emailText(`Hi ${name},`)}

      {emailText("We received a request to reset your password. Click the button below to set a new password. This link expires in 24 hours.")}

      {emailButton(resetUrl, "Reset Password")}

      {emailText("If you didn't request this, you can safely ignore this email.")}

      {emailDivider()}

      {emailText(`Or copy this link into your browser:`, { margin: "0 0 4px", fontSize: 13 })}
      <p style={{ margin: 0, fontSize: 13, color: APP_NAME ? "#2E86C1" : "#2E86C1", wordBreak: "break-all" }}>
        {resetUrl}
      </p>
    </EmailLayout>
  );
}
