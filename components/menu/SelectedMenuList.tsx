import { formatOrderNumber } from "@/lib/orderNumber";
import { useSelectedMenuStore } from "@/store/useSelectedMenuStore";
import { useRef } from "react";
import { toast } from "sonner";
import PaymentDialog from "./PaymentDialog";

const SelectedMenuList = () => {
  const selectedMenuList = useSelectedMenuStore(
    (state) => state.selectedMenuList
  );
  const updateQuantity = useSelectedMenuStore((state) => state.updateQuantity);
  const removeMenu = useSelectedMenuStore((state) => state.removeMenu);
  const totalPrice = useSelectedMenuStore((state) => state.totalPrice);
  const resetSelectedMenuList = useSelectedMenuStore(
    (state) => state.resetSelectedMenuList
  );

  // 응답(주문+출력)을 기다리는 동안 다시 눌러 주문이 중복되지 않게 막는다.
  const submittingRef = useRef(false);

  const handleOrder = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: Array.from(selectedMenuList.entries()).map(
            ([menuId, item]) => ({
              menuId,
              quantity: item.quantity,
              price: item.price,
            })
          ),
        }),
      });

      if (!res.ok) {
        toast.error("주문 실패", {
          description: res.status,
        });
        return;
      }

      resetSelectedMenuList();

      const order = await res.json();
      const orderNumber = formatOrderNumber(order.orderNumber);

      if (order.print?.ok) {
        toast.success(`주문번호 ${orderNumber} 출력 완료`);
      } else {
        // 주문은 접수됐다. 출력은 자동으로 다시 시도하지 않는다.
        toast.error(`주문번호 ${orderNumber} 출력 실패`, {
          description: `주문은 접수되었습니다. (${
            order.print?.error ?? "알 수 없는 오류"
          })`,
          duration: 10000,
        });
      }
    } catch {
      toast.error("주문 실패", {
        description: "네트워크 오류가 발생했습니다.",
      });
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="flex flex-col flex-5 sm:flex-3 sm:w-1/4 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-2 sm:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
        <h2 className="text-sm sm:text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          선택된 메뉴
        </h2>
        <p className="hidden sm:block *:text-sm text-gray-600 mt-1">
          {selectedMenuList.size}개 메뉴 선택됨
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 lg:p-4 space-y-3">
        {selectedMenuList.size === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-2">🛒</div>
            <p>선택된 메뉴가 없습니다</p>
            <p className="text-sm">메뉴를 클릭하여 주문에 추가하세요</p>
          </div>
        ) : (
          Array.from(selectedMenuList.entries()).map(([menuId, item]) => (
            <div
              key={menuId}
              className="bg-gray-50 rounded-xl p-4 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-3 text-sm sm:text-lg">
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <button
                  onClick={() => removeMenu(menuId)}
                  className="text-red-500 hover:text-red-700 transition-colors duration-200"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-row sm:flex-col xl:flex-row items-center justify-between text-sm sm:text-lg">
                <div className="flex items-center gap-2">
                  <button
                    className="w-6 sm:w-8 h-6 sm:h-8 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg flex items-center justify-center font-bold transition-colors duration-200"
                    onClick={() => updateQuantity(menuId, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span className="w-10 sm:w-12 h-6 sm:h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                    {item.quantity}
                  </span>
                  <button
                    className="w-6 sm:w-8 h-6 sm:h-8 bg-green-100 hover:bg-green-200 text-green-600 rounded-lg flex items-center justify-center font-bold transition-colors duration-200"
                    onClick={() => updateQuantity(menuId, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">
                    {(item.price * item.quantity).toLocaleString()}원
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <div className="flex-col lg:flex-row flex lg:items-center justify-between mb-4">
          <span className="hidden sm:block text-xs md:text-md xl:text-lg font-bold text-gray-900">
            총 결제금액
          </span>
          <span className="text-sm md:text-xl xl:text-2xl font-bold text-blue-600">
            {totalPrice.toLocaleString()}원
          </span>
        </div>

        <PaymentDialog
          totalPrice={totalPrice}
          disabled={selectedMenuList.size === 0}
          handleOrder={handleOrder}
        />
      </div>
    </div>
  );
};

export default SelectedMenuList;
