/** 노트북(서버) 현지 시간 기준 날짜 키: YYYY-MM-DD */
export function getOrderDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** 화면·영수증 표기용: 1 -> "001" */
export function formatOrderNumber(orderNumber: number | null | undefined): string {
  if (orderNumber == null) return "";
  return String(orderNumber).padStart(3, "0");
}
