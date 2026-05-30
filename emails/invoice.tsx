import { EmailLayout, emailHeading, emailDivider } from "./layout";

interface InvoiceEmailProps {
  toName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  amount: string;
  status: string;
  invoiceUrl: string;
  orgName: string;
  pan?: string;
  items?: { description: string; quantity: number; rate: number; amount: number }[];
}

const PRIMARY = "#1A3C5E";

function formatNpr(amount: number) {
  return `रू ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function InvoiceEmail({ toName, invoiceNumber, invoiceDate, dueDate, amount, status, invoiceUrl, orgName, pan, items }: InvoiceEmailProps) {
  return (
    <EmailLayout preview={`Invoice ${invoiceNumber} from ${orgName}`}>
      {emailHeading(`Invoice ${invoiceNumber}`)}

      <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: 20 }}>
        <tr>
          <td style={{ fontSize: 14, color: "#6b7280", paddingBottom: 4 }}>From</td>
          <td style={{ fontSize: 14, color: "#6b7280", paddingBottom: 4 }}>To</td>
        </tr>
        <tr>
          <td style={{ fontSize: 15, color: "#374151", fontWeight: 600, paddingBottom: pan ? 2 : 8 }}>{orgName}</td>
          <td style={{ fontSize: 15, color: "#374151", paddingBottom: 8 }}>{toName}</td>
        </tr>
        {pan && (
          <tr>
            <td style={{ fontSize: 13, color: "#6b7280", paddingBottom: 8 }}>PAN: {pan}</td>
            <td />
          </tr>
        )}
      </table>

      <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: 20 }}>
        <tr>
          <td style={{ fontSize: 14, color: "#6b7280", paddingBottom: 4 }}>Date</td>
          <td style={{ fontSize: 14, color: "#6b7280", paddingBottom: 4 }}>Due Date</td>
          <td style={{ fontSize: 14, color: "#6b7280", paddingBottom: 4 }}>Status</td>
        </tr>
        <tr>
          <td style={{ fontSize: 15, color: "#374151", paddingBottom: 8 }}>{invoiceDate}</td>
          <td style={{ fontSize: 15, color: "#374151", paddingBottom: 8 }}>{dueDate}</td>
          <td style={{ fontSize: 15, color: "#374151", paddingBottom: 8 }}>{status}</td>
        </tr>
      </table>

      {items && items.length > 0 && (
        <>
          {emailDivider()}

          <table width="100%" cellPadding={8} cellSpacing={0} style={{ marginBottom: 4 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", fontSize: 13, color: "#6b7280", borderBottom: "2px solid #e5e7eb", padding: "8px 8px" }}>Description</th>
                <th style={{ textAlign: "center", fontSize: 13, color: "#6b7280", borderBottom: "2px solid #e5e7eb", padding: "8px 8px" }}>Qty</th>
                <th style={{ textAlign: "right", fontSize: 13, color: "#6b7280", borderBottom: "2px solid #e5e7eb", padding: "8px 8px" }}>Rate</th>
                <th style={{ textAlign: "right", fontSize: 13, color: "#6b7280", borderBottom: "2px solid #e5e7eb", padding: "8px 8px" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td style={{ fontSize: 14, color: "#374151", borderBottom: "1px solid #e5e7eb", padding: "8px 8px" }}>{item.description}</td>
                  <td style={{ fontSize: 14, color: "#374151", textAlign: "center", borderBottom: "1px solid #e5e7eb", padding: "8px 8px" }}>{item.quantity}</td>
                  <td style={{ fontSize: 14, color: "#374151", textAlign: "right", borderBottom: "1px solid #e5e7eb", padding: "8px 8px" }}>{formatNpr(item.rate)}</td>
                  <td style={{ fontSize: 14, color: "#374151", textAlign: "right", borderBottom: "1px solid #e5e7eb", padding: "8px 8px" }}>{formatNpr(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {emailDivider()}

      <table width="100%" cellPadding={0} cellSpacing={0}>
        <tr>
          <td style={{ textAlign: "right", fontSize: 16, fontWeight: 700, color: PRIMARY }}>
            Total: {amount}
          </td>
        </tr>
      </table>

      <table cellPadding={0} cellSpacing={0} style={{ margin: "24px 0" }}>
        <tr>
          <td style={{ borderRadius: 8, backgroundColor: "#2E86C1", padding: "12px 32px", textAlign: "center" }}>
            <a href={invoiceUrl} style={{ color: "#ffffff", fontSize: 15, fontWeight: 600, textDecoration: "none", fontFamily: "Inter, sans-serif", display: "inline-block" }}>
              View Invoice
            </a>
          </td>
        </tr>
      </table>
    </EmailLayout>
  );
}
