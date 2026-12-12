const FLASK_SERVER_URL = process.env.FLASK_SERVER_URL || "http://localhost:5000";

// 출력 서버는 최대 약 10초 동안 출력 완료를 기다린다. 그보다 조금 길게 잡는다.
const PRINT_TIMEOUT_MS = 15000;

export type PrintResult = { ok: true } | { ok: false; error: string };

/**
 * 주문번호를 출력 서버로 보낸다. 실패해도 재시도하지 않는다.
 * (재시도·대기열을 두면 프린터가 연결되는 순간 밀린 출력이 한꺼번에 나온다)
 */
export async function printOrderNumber(orderNumber: string): Promise<PrintResult> {
  try {
    const res = await fetch(`${FLASK_SERVER_URL}/print`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber }),
      signal: AbortSignal.timeout(PRINT_TIMEOUT_MS),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { ok: false, error: data?.error || `출력 서버 오류 (${res.status})` };
    }
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return { ok: false, error: "출력 서버 응답 시간 초과" };
    }
    return { ok: false, error: "출력 서버에 연결할 수 없습니다" };
  }
}
