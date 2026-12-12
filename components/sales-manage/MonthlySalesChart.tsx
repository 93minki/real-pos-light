"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Order } from "@/lib/types/Order";

interface MonthlySalesChartProps {
  orders: Order[];
  year: number;
  month: number;
}

const MonthlySalesChart = ({ orders, year, month }: MonthlySalesChartProps) => {
  const completed = orders.filter((order) => order.status === "COMPLETED");
  const revenue = completed.reduce((acc, order) => {
    return (
      acc +
      order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    );
  }, 0);

  const topMenus = new Map<string, number>();
  completed.forEach((order) => {
    order.items.forEach((item) => {
      const name = item.menu?.name || `메뉴 ${item.menu.id}`;
      topMenus.set(name, (topMenus.get(name) || 0) + item.quantity);
    });
  });
  const ranking = Array.from(topMenus.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-2xl font-bold">
          {year}년 {month}월 매출
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6 overflow-y-auto">
        <div>
          <div className="text-3xl font-bold leading-tight text-gray-900">
            {revenue.toLocaleString()}원
          </div>
          <p className="mt-2 text-xl text-gray-700">
            완료 주문 {completed.length.toLocaleString()}건
          </p>
        </div>
        {ranking.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-xl font-bold text-gray-900">많이 나간 메뉴</p>
            <ul className="space-y-3">
              {ranking.map(([name, count], index) => (
                <li key={name} className="text-xl leading-snug text-gray-900">
                  <span className="font-medium">
                    {index + 1}. {name}
                  </span>
                  <span className="ml-2 font-bold">{count.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MonthlySalesChart;
