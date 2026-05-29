export interface NepaliDate {
  year: number;
  month: number;
  day: number;
}

export interface ADDate {
  year: number;
  month: number;
  day: number;
}

const nepaliMonths = [
  "बैशाख",
  "जेठ",
  "असार",
  "साउन",
  "भदौ",
  "असोज",
  "कात्तिक",
  "मंसिर",
  "पुष",
  "माघ",
  "फागुन",
  "चैत",
] as const;

const nepaliMonthsEnglish = [
  "Baishakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
] as const;

export function getNepaliMonthName(month: number, english = false): string {
  if (english) return nepaliMonthsEnglish[month - 1] ?? "";
  return nepaliMonths[month - 1] ?? "";
}

export function getNepaliFiscalYear(date?: Date): string {
  const now = date ?? new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  // Nepali fiscal year: Shrawan (month 4) to Ashadh (month 3)
  if (month >= 7) {
    return `${year}/${(year + 1).toString().slice(2)}`;
  }
  return `${year - 1}/${year.toString().slice(2)}`;
}

export function formatNepaliFiscalYear(fiscalYear: string): string {
  // e.g., "2081/82"
  return fiscalYear;
}

export function toNepaliFiscalYearRange(bsYear: number): string {
  return `${bsYear}/${(bsYear + 1).toString().slice(2)}`;
}

export function getCurrentFiscalYearStart(): Date {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  // Fiscal year starts Shrawan 1 (approx July 16/17)
  if (month >= 7) {
    return new Date(year, 6, 16); // July 16
  }
  return new Date(year - 1, 6, 16);
}


