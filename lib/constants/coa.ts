export interface AccountGroup {
  code: string;
  name: string;
  nameNe: string;
  normalBalance: "debit" | "credit";
  subGroups: AccountSubGroup[];
}

export interface AccountSubGroup {
  code: string;
  name: string;
  nameNe: string;
  normalBalance: "debit" | "credit";
}

export const CHART_OF_ACCOUNTS_GROUPS: AccountGroup[] = [
  {
    code: "1",
    name: "Assets",
    nameNe: "सम्पत्तिहरू",
    normalBalance: "debit",
    subGroups: [
      { code: "11", name: "Current Assets", nameNe: "चालू सम्पत्ति", normalBalance: "debit" },
      { code: "12", name: "Fixed Assets", nameNe: "स्थिर सम्पत्ति", normalBalance: "debit" },
      { code: "13", name: "Intangible Assets", nameNe: "अमूर्त सम्पत्ति", normalBalance: "debit" },
    ],
  },
  {
    code: "2",
    name: "Liabilities",
    nameNe: "दायित्वहरू",
    normalBalance: "credit",
    subGroups: [
      { code: "21", name: "Current Liabilities", nameNe: "चालू दायित्व", normalBalance: "credit" },
      { code: "22", name: "Long-Term Liabilities", nameNe: "दीर्घकालीन दायित्व", normalBalance: "credit" },
    ],
  },
  {
    code: "3",
    name: "Equity",
    nameNe: "पूँजी",
    normalBalance: "credit",
    subGroups: [
      { code: "31", name: "Share Capital", nameNe: "सेयर पूँजी", normalBalance: "credit" },
      { code: "32", name: "Retained Earnings", nameNe: "जम्मा भएको मुनाफा", normalBalance: "credit" },
    ],
  },
  {
    code: "4",
    name: "Income",
    nameNe: "आम्दानी",
    normalBalance: "credit",
    subGroups: [
      { code: "41", name: "Operating Income", nameNe: "सञ्चालन आम्दानी", normalBalance: "credit" },
      { code: "42", name: "Non-Operating Income", nameNe: "गैर-सञ्चालन आम्दानी", normalBalance: "credit" },
    ],
  },
  {
    code: "5",
    name: "Expenses",
    nameNe: "खर्चहरू",
    normalBalance: "debit",
    subGroups: [
      { code: "51", name: "COGS", nameNe: "बिक्रीको लागत", normalBalance: "debit" },
      { code: "52", name: "Operating Expenses", nameNe: "सञ्चालन खर्च", normalBalance: "debit" },
      { code: "53", name: "Admin Expenses", nameNe: "प्रशासनिक खर्च", normalBalance: "debit" },
      { code: "54", name: "Finance Expenses", nameNe: "वित्तीय खर्च", normalBalance: "debit" },
    ],
  },
];

export const DEPRECIATION_POOLS = [
  { pool: "A", name: "Buildings & Structures", rate: 0.05, example: "Office building, factory, warehouse" },
  { pool: "B", name: "Computers & Technology", rate: 0.25, example: "Computers, servers, software, scanners" },
  { pool: "C", name: "Vehicles & Equipment", rate: 0.15, example: "Cars, trucks, machinery, generators" },
  { pool: "D", name: "Furniture & Fixtures", rate: 0.2, example: "Office furniture, shelves, fixtures" },
  { pool: "E", name: "Intangibles", rate: 0.07, example: "Patents, goodwill, licenses" },
];
