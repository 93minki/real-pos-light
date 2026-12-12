"use client";
import { SquareChevronLeft, SquareChevronRight } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";

interface CalendarProps {
  year: number;
  setYear: Dispatch<SetStateAction<number>>;
  month: number;
  setMonth: Dispatch<SetStateAction<number>>;
  day: number;
  setDay: Dispatch<SetStateAction<number>>;
}

export const Calendar = ({
  year,
  setYear,
  month,
  setMonth,
  day,
  setDay,
}: CalendarProps) => {
  const [dayArray, setDayArray] = useState<string[]>([]);

  useEffect(() => {
    const start = new Date(year, month - 1, 1);
    const last = new Date(year, month, 0);

    const indentCount = start.getDay();
    const days = Array.from({ length: last.getDate() }, (_, i) =>
      (i + 1).toString()
    );
    for (let i = 0; i < indentCount; i++) {
      days.unshift(" ");
    }

    const moreDaysCount = 7 - (days.length % 7);

    for (let i = 0; i < moreDaysCount; i++) {
      days.push(" ");
    }
    setDayArray(days);
  }, [year, month]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow">
        <SquareChevronLeft
          className="h-9 w-9 cursor-pointer transition hover:text-blue-500 sm:h-11 sm:w-11"
          onClick={() => {
            if (month === 1) {
              setYear((prev) => prev - 1);
              setMonth(12);
            } else {
              setMonth((prev) => prev - 1);
            }
          }}
        />
        <span className="text-2xl font-bold sm:text-3xl">
          {year}년 {month}월
        </span>
        <SquareChevronRight
          className="h-9 w-9 cursor-pointer transition hover:text-blue-500 sm:h-11 sm:w-11"
          onClick={() => {
            if (month === 12) {
              setYear((prev) => prev + 1);
              setMonth(1);
            } else {
              setMonth((prev) => prev + 1);
            }
          }}
        />
      </div>

      <div className="grid grid-cols-7 gap-1 rounded-lg bg-white p-2 shadow sm:gap-1.5 sm:p-3">
        {["일", "월", "화", "수", "목", "금", "토"].map((day, index) => (
          <div
            key={index}
            className={`py-1 text-center text-lg font-bold sm:text-xl ${
              index === 0
                ? "text-red-500"
                : index === 6
                ? "text-blue-500"
                : "text-gray-700"
            }`}
          >
            {day}
          </div>
        ))}
        {dayArray.map((arr, i) => {
          const isToday = (() => {
            const today = new Date();
            return (
              +arr === today.getDate() &&
              month === today.getMonth() + 1 &&
              year === today.getFullYear()
            );
          })();
          return (
            <button
              key={i}
              disabled={arr === " "}
              className={`flex aspect-square w-full min-w-11 items-center justify-center rounded-full border-none text-xl font-semibold outline-none transition focus:ring-2 focus:ring-blue-400 sm:text-2xl
                ${
                  arr === " "
                    ? "bg-transparent cursor-default"
                    : day === +arr
                    ? "bg-blue-500 text-white font-bold shadow-lg"
                    : isToday
                    ? "bg-blue-100 text-blue-700 font-semibold"
                    : "hover:bg-gray-100 text-gray-800"
                }
              `}
              onClick={() => {
                setDay(+arr);
              }}
            >
              <span className="w-full h-full flex justify-center items-center">
                {arr}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
