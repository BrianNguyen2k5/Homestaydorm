import { useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { vi } from "date-fns/locale";
import { formatDateValue, parseDateValue } from "./date-values";

registerLocale("vi", vi);

const currentYear = new Date().getFullYear();
const contractYearOptions = Array.from(
  { length: 100 },
  (_, index) => 2000 + index,
);
const dobYearOptions = Array.from(
  { length: 127 },
  (_, index) => currentYear - 126 + index,
).reverse();

export const DateCalendarField = ({
  label,
  value,
  onChange,
  isDOB = false,
  inputClassName,
  minDate,
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  isDOB?: boolean;
  inputClassName?: string;
  minDate?: Date;
  readOnly?: boolean;
}) => {
  const selectedDate = parseDateValue(value);
  const years = isDOB ? dobYearOptions : contractYearOptions;
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);

  return (
    <div>
      <label className="block text-xs font-bold uppercase mb-1">{label}</label>
      <DatePicker
        locale="vi"
        calendarStartDay={1}
        formatWeekDay={(nameOfDay) => {
          const clean = nameOfDay.toLowerCase().trim();
          if (clean.includes("chủ nhật") || clean.includes("sunday"))
            return "CN";
          if (clean.includes("hai") || clean.includes("monday")) return "T2";
          if (clean.includes("ba") || clean.includes("tuesday")) return "T3";
          if (clean.includes("tư") || clean.includes("wednesday")) return "T4";
          if (clean.includes("năm") || clean.includes("thursday")) return "T5";
          if (clean.includes("sáu") || clean.includes("friday")) return "T6";
          if (clean.includes("bảy") || clean.includes("saturday")) return "T7";
          return nameOfDay;
        }}
        selected={selectedDate}
        onChange={(date: Date | null) => onChange(formatDateValue(date))}
        readOnly={readOnly}
        disabled={readOnly}
        className={
          (inputClassName ||
            "h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm") +
          (readOnly
            ? " bg-neutral-100 cursor-not-allowed text-neutral-500"
            : "")
        }
        dateFormat="dd/MM/yyyy"
        placeholderText="Chọn ngày"
        maxDate={new Date(2099, 11, 31)}
        minDate={
          minDate || (isDOB ? new Date(1900, 0, 1) : new Date(2000, 0, 1))
        }
        popperClassName="contract-datepicker-popper"
        calendarClassName="contract-datepicker-calendar"
        renderCustomHeader={({
          date,
          decreaseMonth,
          increaseMonth,
          changeYear,
          changeMonth,
        }) => (
          <div className="contract-datepicker-header">
            <div className="relative">
              <button
                type="button"
                className="contract-datepicker-title hover:text-neutral-600 transition-colors flex items-center gap-1 select-none"
                onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
              >
                <span>
                  thg {date.getMonth() + 1} {date.getFullYear()}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                  stroke="currentColor"
                  className={`w-3 h-3 transition-transform duration-200 ${isYearDropdownOpen ? "rotate-180" : ""}`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>

              {isYearDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-24 max-h-40 overflow-y-auto bg-white border border-neutral-200 rounded-lg shadow-lg z-[100] py-1">
                  {years.map((year) => (
                    <button
                      key={year}
                      type="button"
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-neutral-100 transition-colors ${
                        year === date.getFullYear()
                          ? "font-bold text-blue-600 bg-blue-50"
                          : "text-neutral-700"
                      }`}
                      onClick={() => {
                        changeYear(year);
                        setIsYearDropdownOpen(false);
                      }}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="contract-datepicker-nav"
                onClick={decreaseMonth}
                aria-label="Tháng trước"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                  stroke="currentColor"
                  className="w-3 h-3"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 19.5L8.25 12l7.5-7.5"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                onClick={() => {
                  const today = new Date();
                  changeMonth(today.getMonth());
                  changeYear(today.getFullYear());
                }}
                aria-label="Tháng hiện tại"
              >
                <span className="text-[10px] leading-none">●</span>
              </button>
              <button
                type="button"
                className="contract-datepicker-nav"
                onClick={increaseMonth}
                aria-label="Tháng sau"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                  stroke="currentColor"
                  className="w-3.5 h-3.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
};
