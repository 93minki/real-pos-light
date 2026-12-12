import { Order } from "@/lib/types/Order";
import * as React from "react";
import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart";

interface DailySalesBarChartProps {
  orders: Order[];
}

const BAR_COLORS = [
  "#1d4ed8",
  "#dc2626",
  "#15803d",
  "#c2410c",
  "#7e22ce",
  "#0e7490",
  "#be185d",
  "#a16207",
];

const chartConfig = {
  sales: { label: "판매량" },
} satisfies ChartConfig;

const DailySalesBarChart = ({ orders }: DailySalesBarChartProps) => {
  const menuSales = React.useMemo(() => {
    const menuMap = new Map<string, number>();

    orders.forEach((order) => {
      if (order.status !== "COMPLETED") return;
      order.items.forEach((item) => {
        const menuName = item.menu?.name || `메뉴 ${item.menu.id}`;
        menuMap.set(menuName, (menuMap.get(menuName) || 0) + item.quantity);
      });
    });

    return Array.from(menuMap.entries())
      .map(([menu, sales]) => ({ menu, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 8)
      .reverse();
  }, [orders]);

  if (menuSales.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-xl text-gray-500">
        판매 데이터가 없습니다
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-full w-full">
      <BarChart
        data={menuSales}
        layout="vertical"
        margin={{ left: 8, right: 48, top: 8, bottom: 8 }}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="menu"
          width={210}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 20, fill: "#111827" }}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="sales" radius={[0, 6, 6, 0]} barSize={28}>
          {menuSales.map((item, index) => (
            <Cell
              key={item.menu}
              fill={BAR_COLORS[(menuSales.length - 1 - index) % BAR_COLORS.length]}
            />
          ))}
          <LabelList
            dataKey="sales"
            position="right"
            style={{ fontSize: 20, fontWeight: 700, fill: "#111827" }}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
};

export default DailySalesBarChart;
