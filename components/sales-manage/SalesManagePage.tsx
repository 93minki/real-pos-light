"use client";

import { Order } from "@/lib/types/Order";
import { useEffect, useMemo, useState } from "react";
import { Calendar } from "./Calendar";
import DailyOrderList from "./DailyOrderList";
import DailySalesBarChart from "./DailySalesBarChart";
import { HourlySalesChart } from "./HourlySalesChart";
import MonthlySalesChart from "./MonthlySalesChart";

const SalesManagePage = () => {
  const date = new Date();
  const [year, setYear] = useState<number>(date.getFullYear());
  const [month, setMonth] = useState<number>(date.getMonth() + 1);
  const [day, setDay] = useState<number>(date.getDate());

  const [monthlyOrders, setMonthlyOrders] = useState<Order[]>([]);
  const [chartOrList, setChartOrList] = useState<"chart" | "list">("chart");
  useEffect(() => {
    const fetchMonthlyOrders = async () => {
      try {
        const monthString = `${year}-${month.toString().padStart(2, "0")}`;
        const res = await fetch(`/api/orders?month=${monthString}`);

        if (!res.ok) {
          throw new Error(`HTTP Error, status: ${res.status}`);
        }

        const data = await res.json();
        setMonthlyOrders(data);
      } catch (err) {
        console.error("월별 주문 목록 조회 실패", err);
      }
    };

    fetchMonthlyOrders();
  }, [year, month]);

  const dailyOrders = useMemo(() => {
    return monthlyOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return (
        orderDate.getFullYear() === year &&
        orderDate.getMonth() === month - 1 &&
        orderDate.getDate() === day &&
        order.status === "COMPLETED"
      );
    });
  }, [monthlyOrders, year, month, day]);

  const sortedOrders = dailyOrders.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const dailySales = dailyOrders.reduce((acc, order) => {
    return (
      acc +
      order.items.reduce((acc, item) => acc + item.price * item.quantity, 0)
    );
  }, 0);

  return (
    <div className="w-full h-dvh bg-gray-50 p-6 pt-18 xl:pt-20">
      <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-[28rem_minmax(0,1fr)]">
        <div className="flex min-h-0 w-full max-w-[28rem] flex-col gap-4">
          <Calendar
            year={year}
            setYear={setYear}
            month={month}
            setMonth={setMonth}
            day={day}
            setDay={setDay}
          />
          <div className="min-h-0 flex-1">
            <MonthlySalesChart
              orders={monthlyOrders}
              year={year}
              month={month}
            />
          </div>
        </div>

        <div className="flex h-full min-h-0 flex-col rounded-xl border border-gray-200 bg-white shadow-sm">
          {chartOrList === "chart" ? (
            <div className="p-6 flex flex-col h-full">
              <div className="flex items-center justify-between flex-none mb-4">
                <h2
                  className="text-2xl font-bold text-gray-900 cursor-pointer"
                  onClick={() => setChartOrList("list")}
                >
                  {month}월 {day}일 판매량
                </h2>
                <p className="text-2xl text-gray-900 font-bold flex flex-col items-end">
                  <span>{dailySales.toLocaleString()}원</span>
                  <span className="text-lg font-medium text-gray-600">
                    완료 주문 {sortedOrders.length}건
                  </span>
                </p>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
                <div className="h-[420px] shrink-0">
                  <DailySalesBarChart orders={dailyOrders} />
                </div>
                <HourlySalesChart orders={dailyOrders} />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden">
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h2
                      className="text-lg font-semibold text-gray-900 cursor-pointer"
                      onClick={() => setChartOrList("chart")}
                    >
                      {year}년 {month}월 {day}일 주문 내역
                    </h2>
                    <p className="text-xs text-gray-600 mt-1">
                      총 {sortedOrders.length}건의 완료된 주문
                    </p>
                  </div>
                  <p className="text-xl text-gray-600 font-bold px-6 py-4">
                    {dailySales.toLocaleString()}원
                  </p>
                </div>
                <DailyOrderList
                  orders={sortedOrders}
                  year={year}
                  month={month}
                  selectedDay={day}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesManagePage;
