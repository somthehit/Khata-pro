import { EmailLayout, emailHeading, emailText, emailButton, emailDivider } from "./layout";
import { APP_NAME } from "@/lib/constants";

interface WelcomeEmailProps {
  name: string;
  orgName: string;
  dashboardUrl: string;
}

export function WelcomeEmail({ name, orgName, dashboardUrl }: WelcomeEmailProps) {
  return (
    <EmailLayout preview={`Welcome to ${APP_NAME}, ${name}!`}>
      {emailHeading(`Welcome to ${APP_NAME}, ${name}!`)}
      {emailText(`Your organization **${orgName}** has been created successfully. You now have access to Nepal's most comprehensive NFRS-compliant accounting platform.`)}

      {emailDivider()}

      {emailText("Here's what you can do next:")}
      <ul style={{ padding: "0 0 0 20px", margin: "0 0 16px", fontSize: 15, lineHeight: "28px", color: "#374151" }}>
        <li>Set up your Chart of Accounts</li>
        <li>Configure tax rates (VAT 13%, TDS slabs)</li>
        <li>Add products to your inventory</li>
        <li>Create your first invoice</li>
      </ul>

      {emailDivider()}

      {emailButton(dashboardUrl, "Go to Dashboard")}

      {emailText("If you have any questions, reply to this email or contact our support team.", { margin: 0 })}
    </EmailLayout>
  );
}
