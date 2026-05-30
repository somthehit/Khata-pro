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

const REF_BS_YEAR = 2000;
const REF_AD: ADDate = { year: 1943, month: 4, day: 14 };

type MonthDays = [number, number, number, number, number, number, number, number, number, number, number, number];

const bsMonthDays: Record<number, MonthDays> = {
  2000: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2001: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2002: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2003: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2004: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2005: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2006: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2007: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2008: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2009: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2010: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2011: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2012: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2013: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2014: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2015: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2016: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2017: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2018: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2019: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2020: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2021: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2022: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2023: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2024: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2025: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2026: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2027: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2028: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2029: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2030: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2031: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2032: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2033: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2034: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2035: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2036: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2037: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2038: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2039: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2040: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2041: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2042: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2043: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2044: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2045: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2046: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2047: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2048: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2049: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2050: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2051: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2052: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2053: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2054: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2055: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2056: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2057: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2058: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2059: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2060: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2061: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2062: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2063: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2064: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2065: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2066: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2067: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2068: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2069: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2070: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2071: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2072: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2073: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2074: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2075: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2076: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2077: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2078: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2079: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2080: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2081: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2082: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2083: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2084: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2085: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2086: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2087: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2088: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2089: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2090: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2091: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2092: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2093: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2094: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2095: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2096: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2097: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2098: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2099: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2100: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
};

export const MIN_BS_YEAR = 2000;
export const MAX_BS_YEAR = 2100;

export const nepaliMonths = [
  "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
  "कात्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत",
] as const;

export const nepaliMonthsEnglish = [
  "Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
] as const;

export function getBsMonthDays(bsYear: number, bsMonth: number): number {
  const data = bsMonthDays[bsYear];
  if (!data) return 30;
  if (bsMonth < 1 || bsMonth > 12) return 30;
  return data[bsMonth - 1];
}

export function isValidBsDate(bsYear: number, bsMonth: number, bsDay: number): boolean {
  if (bsYear < MIN_BS_YEAR || bsYear > MAX_BS_YEAR) return false;
  if (bsMonth < 1 || bsMonth > 12) return false;
  const maxDay = getBsMonthDays(bsYear, bsMonth);
  return bsDay >= 1 && bsDay <= maxDay;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInAdMonth(year: number, month: number): number {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month === 2 && isLeapYear(year)) return 29;
  return days[month - 1];
}

function adToDayNumber(adYear: number, adMonth: number, adDay: number): number {
  let totalDays = 0;
  for (let y = REF_AD.year; y < adYear; y++) {
    totalDays += isLeapYear(y) ? 366 : 365;
  }
  for (let m = REF_AD.month; m < adMonth; m++) {
    totalDays += daysInAdMonth(adYear, m);
  }
  totalDays += adDay - REF_AD.day;
  return totalDays;
}

function dayNumberToAd(days: number): ADDate {
  let year = REF_AD.year;
  let remaining = days;
  while (remaining > 0) {
    const yearDays = isLeapYear(year) ? 366 : 365;
    if (remaining >= yearDays) {
      remaining -= yearDays;
      year++;
    } else {
      break;
    }
  }
  for (let month = 1; month <= 12; month++) {
    const dim = daysInAdMonth(year, month);
    if (remaining >= dim) {
      remaining -= dim;
    } else {
      return { year, month, day: REF_AD.day + remaining };
    }
  }
  return { year, month: 12, day: 31 };
}

export function adToBs(adYear: number, adMonth: number, adDay: number): NepaliDate | null {
  if (adYear < REF_AD.year) return null;
  const totalDays = adToDayNumber(adYear, adMonth, adDay);
  if (totalDays < 0) return null;

  let bsYear = REF_BS_YEAR;
  let remaining = totalDays;

  while (remaining > 0) {
    const yearDays = Object.values(bsMonthDays[bsYear] ?? []).reduce((s, d) => s + d, 0);
    if (remaining >= yearDays) {
      remaining -= yearDays;
      bsYear++;
    } else {
      break;
    }
  }
  if (bsYear > MAX_BS_YEAR) return null;

  for (let month = 1; month <= 12; month++) {
    const dim = getBsMonthDays(bsYear, month);
    if (remaining >= dim) {
      remaining -= dim;
    } else {
      return { year: bsYear, month, day: remaining + 1 };
    }
  }

  return { year: bsYear, month: 12, day: getBsMonthDays(bsYear, 12) };
}

export function bsToAd(bsYear: number, bsMonth: number, bsDay: number): ADDate | null {
  if (!isValidBsDate(bsYear, bsMonth, bsDay)) return null;

  let totalDays = 0;
  for (let y = REF_BS_YEAR; y < bsYear; y++) {
    totalDays += Object.values(bsMonthDays[y] ?? []).reduce((s, d) => s + d, 0);
  }
  for (let m = 1; m < bsMonth; m++) {
    totalDays += getBsMonthDays(bsYear, m);
  }
  totalDays += bsDay - 1;

  return dayNumberToAd(totalDays);
}

export function getTodayBs(): string {
  const now = new Date();
  const bs = adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
  if (!bs) return `${REF_BS_YEAR}/01/01`;
  return formatBsDate(bs);
}

export function getTodayBsDate(): NepaliDate {
  const now = new Date();
  return adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate()) ?? { year: REF_BS_YEAR, month: 1, day: 1 };
}

export function formatBsDate(date: NepaliDate): string {
  return `${date.year}/${String(date.month).padStart(2, "0")}/${String(date.day).padStart(2, "0")}`;
}

export function formatBsDateShort(date: NepaliDate): string {
  return `${date.year}/${date.month}/${date.day}`;
}

export function formatBsWithMonthName(date: NepaliDate, english = false): string {
  const monthName = english ? nepaliMonthsEnglish[date.month - 1] : nepaliMonths[date.month - 1];
  return `${monthName} ${date.day}, ${date.year}`;
}

export function parseBsDate(str: string): NepaliDate | null {
  const parts = str.split(/[\/\-]/);
  if (parts.length !== 3) return null;
  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]);
  const day = parseInt(parts[2]);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
  if (!isValidBsDate(year, month, day)) return null;
  return { year, month, day };
}

export function getNepaliMonthName(month: number, english = false): string {
  if (month < 1 || month > 12) return "";
  return english ? nepaliMonthsEnglish[month - 1] : nepaliMonths[month - 1];
}

export function getNepaliFiscalYear(date?: Date): string {
  const now = date ?? new Date();
  const bs = adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
  if (!bs) {
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    if (month >= 7) return `${year}/${(year + 1).toString().slice(2)}`;
    return `${year - 1}/${year.toString().slice(2)}`;
  }
  return toNepaliFiscalYearRange(bs.month >= 4 ? bs.year : bs.year - 1);
}

export function getBsFiscalYear(bsDate: NepaliDate): number {
  return bsDate.month >= 4 ? bsDate.year : bsDate.year - 1;
}

export function formatNepaliFiscalYear(fiscalYear: string): string {
  return fiscalYear;
}

export function toNepaliFiscalYearRange(bsYear: number): string {
  return `${bsYear}/${(bsYear + 1).toString().slice(2)}`;
}

export function getCurrentFiscalYearStart(): Date {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  if (month >= 7) return new Date(year, 6, 16);
  return new Date(year - 1, 6, 16);
}

export function getBsFiscalYearRange(bsYear: number): { start: NepaliDate; end: NepaliDate } {
  return {
    start: { year: bsYear, month: 4, day: 1 },
    end: { year: bsYear + 1, month: 3, day: getBsMonthDays(bsYear + 1, 3) },
  };
}

export function getBsDateFromAdInput(adDateStr: string): string {
  if (!adDateStr) return "";
  const d = new Date(adDateStr);
  if (isNaN(d.getTime())) return "";
  const bs = adToBs(d.getFullYear(), d.getMonth() + 1, d.getDate());
  if (!bs) return "";
  return formatBsDate(bs);
}
