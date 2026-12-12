import { Order } from "@/lib/types/Order";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart";

interface HourlySalesChartProps {
  orders: Order[];
}

const chartConfig = {
  total: { label: "판매 잔 수", color: "#1d4ed8" },
} satisfies ChartConfig;

const menuTotalsForHour = (orders: Order[], hour: number) => {
  const menuMap = new Map<string, number>();
  orders.forEach((order) => {
    if (new Date(order.createdAt).getHours() !== hour) return;
    order.items.forEach((item) => {
      const menuName = item.menu?.name || `메뉴 ${item.menu.id}`;
      menuMap.set(menuName, (menuMap.get(menuName) || 0) + item.quantity);
    });
  });
  return Array.from(menuMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

export function HourlySalesChart({ orders }: HourlySalesChartProps) {
  const hourly = useMemo(() => {
    const totals = Array.from({ length: 24 }, () => 0);
    orders.forEach((order) => {
      const hour = new Date(order.createdAt).getHours();
      order.items.forEach((item) => {
        totals[hour] += item.quantity;
      });
    });

    const active = totals
      .map((total, hour) => ({ hour, total }))
      .filter((item) => item.total > 0);
    if (active.length === 0) return [];

    const start = active[0].hour;
    const end = active[active.length - 1].hour;
    return totals.slice(start, end + 1).map((total, index) => ({
      hour: start + index,
      label: `${start + index}시`,
      total,
    }));
  }, [orders]);

  const orderKey = orders.map((order) => order.id).join(",");
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  useEffect(() => {
    const busiest = hourly.reduce<{ hour: number; total: number } | null>(
      (best, item) => (best === null || item.total > best.total ? item : best),
      null
    );
    setSelectedHour(busiest && busiest.total > 0 ? busiest.hour : null);
  }, [orderKey, hourly]);

  const hourMenus = useMemo(() => {
    if (selectedHour === null) return [];
    return menuTotalsForHour(orders, selectedHour);
  }, [orders, selectedHour]);

  if (hourly.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-xl text-gray-500">
        판매 데이터가 없습니다
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-2xl font-bold text-gray-900">시간별 판매</h3>
        <p className="text-lg text-gray-600">막대를 누르면 그 시간 메뉴가 나옵니다</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <ChartContainer config={chartConfig} className="aspect-auto min-h-[180px] w-full flex-1">
          <BarChart
            data={hourly}
            margin={{ left: 0, right: 8, top: 8, bottom: 8 }}
            onClick={(state) => {
              const hour = state?.activePayload?.[0]?.payload?.hour;
              if (typeof hour === "number") setSelectedHour(hour);
            }}
          >
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 16, fill: "#111827" }}
              interval={0}
            />
            <YAxis hide />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="total" radius={[6, 6, 0, 0]} cursor="pointer">
              {hourly.map((item) => (
                <Cell
                  key={item.hour}
                  fill={item.hour === selectedHour ? "#1d4ed8" : "#bfdbfe"}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
        <div>
          <p className="mb-2 text-3xl font-bold text-gray-900">{selectedHour}시</p>
          <ul className="space-y-2">
            {hourMenus.map((menu) => (
              <li
                key={menu.name}
                className="flex items-baseline justify-between gap-4 text-2xl"
              >
                <span className="font-medium text-gray-900">{menu.name}</span>
                <span className="shrink-0 font-bold text-gray-900">{menu.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
