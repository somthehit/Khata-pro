export const ORGANIZATION_TYPES = [
  { value: "proprietorship", label: "Proprietorship", labelNe: "एकल स्वामित्व" },
  { value: "partnership", label: "Partnership", labelNe: "साझेदारी" },
  { value: "private_company", label: "Private Limited", labelNe: "निजी लिमिटेड" },
  { value: "public_company", label: "Public Limited", labelNe: "सार्वजनिक लिमिटेड" },
  { value: "cooperative", label: "Cooperative", labelNe: "सहकारी" },
  { value: "non_profit", label: "Non-Profit / NGO", labelNe: "गैर-नाफामूलक" },
  { value: "government", label: "Government", labelNe: "सरकारी" },
] as const;

export type OrganizationType = (typeof ORGANIZATION_TYPES)[number]["value"];

export function getOrgTypeRoutes(type: OrganizationType): { base: string; label: string } {
  switch (type) {
    case "cooperative":
      return { base: "/cooperative/members", label: "Cooperative" };
    case "non_profit":
      return { base: "/overview", label: "Dashboard" };
    case "government":
      return { base: "/overview", label: "Dashboard" };
    default:
      return { base: "/overview", label: "Dashboard" };
  }
}
