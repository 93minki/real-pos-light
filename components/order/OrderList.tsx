"use client";

import { useOrderStore } from "@/store/useOrderStore";
import { useEffect, useRef, useState } from "react";
import OrderCard from "./OrderCard";

interface OrderListProps {
  statusFilter?: string;
  layout?: "list" | "grid";
}

const PAGE_SIZE = 9;

const OrderList = ({ statusFilter, layout = "list" }: OrderListProps) => {
  const todayOrders = useOrderStore((state) => state.todayOrders);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(PAGE_SIZE);

  const filteredOrders = statusFilter
    ? statusFilter === "COMPLETED"
      ? todayOrders
          .filter((order) => order.status === statusFilter)
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
      : todayOrders
          .filter((order) => order.status === statusFilter)
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          )
    : todayOrders;

  const revealMore = () => {
    const el = scrollerRef.current;
    if (!el || el.clientHeight === 0 || shown >= filteredOrders.length) return;
    const fillsViewport = el.scrollHeight > el.clientHeight + 8;
    const nearEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 320;
    if (!fillsViewport || nearEnd) {
      setShown((current) => Math.min(filteredOrders.length, current + PAGE_SIZE));
    }
  };

  useEffect(() => {
    revealMore();
  }, [shown, filteredOrders.length]);

  const visibleOrders = filteredOrders.slice(0, shown);

  return (
    <div ref={scrollerRef} className="h-full overflow-y-auto" onScroll={revealMore}>
      <div
        className={`${
          layout === "grid"
            ? "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:auto-rows-[800px]"
            : "space-y-4 pt-1 sm:pt-4"
        }`}
      >
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-500 col-span-4">
            <div className="text-4xl mb-2">📋</div>
            <p>해당 상태의 주문이 없습니다</p>
          </div>
        ) : (
          visibleOrders.map((order) => (
            <OrderCard key={order.id} order={order} layout={layout} />
          ))
        )}
      </div>
    </div>
  );
};

export default OrderList;
