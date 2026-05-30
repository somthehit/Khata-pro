"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getTodayBsDate,
  getBsMonthDays,
  isValidBsDate,
  formatBsDate,
  parseBsDate,
  getNepaliMonthName,
  nepaliMonthsEnglish,
  MIN_BS_YEAR,
  MAX_BS_YEAR,
  type NepaliDate,
} from "@/lib/utils/nepali-date";
import { useLanguage } from "@/lib/utils/language";

interface NepaliDatePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  placeholder?: string;
  label?: string;
  labelNe?: string;
}

export function NepaliDatePicker({
  value,
  onChange,
  className,
  placeholder,
  label: labelEn,
  labelNe,
}: NepaliDatePickerProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const parsed = value ? parseBsDate(value) : null;
  const today = getTodayBsDate();

  const [year, setYear] = useState(parsed?.year ?? today.year);
  const [month, setMonth] = useState(parsed?.month ?? today.month);
  const [day, setDay] = useState(parsed?.day ?? today.day);

  useEffect(() => {
    if (parsed) {
      setYear(parsed.year);
      setMonth(parsed.month);
      setDay(parsed.day);
    }
  }, [value]);

  const handleApply = useCallback(() => {
    if (!isValidBsDate(year, month, day)) return;
    const formatted = formatBsDate({ year, month, day });
    onChange?.(formatted);
    setOpen(false);
  }, [year, month, day, onChange]);

  const handleToday = useCallback(() => {
    setYear(today.year);
    setMonth(today.month);
    setDay(today.day);
  }, [today]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const maxDay = getBsMonthDays(year, month);
  const safeDay = Math.min(day, maxDay);

  const years: number[] = [];
  for (let y = MIN_BS_YEAR; y <= MAX_BS_YEAR; y++) years.push(y);

  const days: number[] = [];
  for (let d = 1; d <= maxDay; d++) days.push(d);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {(labelEn || labelNe) && (
        <label className="mb-1.5 block text-sm font-medium text-foreground">
          {t(labelEn!, labelNe!)}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors",
          "hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          !value && "text-muted-foreground",
        )}
      >
        <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="flex-1 text-left">
          {value || placeholder || t("Select BS date", "बीएस मिति चयन गर्नुहोस्")}
        </span>
        <span className="text-[10px] text-muted-foreground">{t("BS", "बीएस")}</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-[320px] rounded-lg border bg-popover shadow-lg">
          <div className="border-b px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setYear((y) => Math.max(MIN_BS_YEAR, y - 1))}
                className="rounded p-1 hover:bg-accent"
                disabled={year <= MIN_BS_YEAR}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium tabular-nums">
                {year}
              </span>
              <button
                type="button"
                onClick={() => setYear((y) => Math.min(MAX_BS_YEAR, y + 1))}
                className="rounded p-1 hover:bg-accent"
                disabled={year >= MAX_BS_YEAR}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 p-3">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {t("Year", "वर्ष")}
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="h-8 w-full rounded border border-input bg-background px-1 text-xs"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {t("Month", "महिना")}
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="h-8 w-full rounded border border-input bg-background px-1 text-xs"
              >
                {nepaliMonthsEnglish.map((name, i) => (
                  <option key={i + 1} value={i + 1}>
                    {t(name, getNepaliMonthName(i + 1))}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {t("Day", "दिन")}
              </label>
              <select
                value={safeDay}
                onChange={(e) => setDay(Number(e.target.value))}
                className="h-8 w-full rounded border border-input bg-background px-1 text-xs"
              >
                {days.map((d) => (
                  <option key={d} value={d}>{String(d).padStart(2, "0")}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between border-t px-3 py-2">
            <button
              type="button"
              onClick={handleToday}
              className="text-xs text-accent hover:underline"
            >
              {t("Today", "आज")}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border px-3 py-1 text-xs hover:bg-accent"
              >
                {t("Cancel", "रद्द")}
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="rounded-md bg-primary px-3 py-1 text-xs text-primary-foreground hover:bg-primary/90"
              >
                {t("Apply", "लागू")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
