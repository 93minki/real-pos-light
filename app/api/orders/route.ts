import { formatOrderNumber, getOrderDateKey } from "@/lib/orderNumber";
import { printOrderNumber } from "@/lib/print";
import { broadcast } from "@/lib/sse";
import { OrderStatus, PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// 매일 첫 주문번호
const FIRST_ORDER_NUMBER = 100;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const month = searchParams.get("month");

    let whereClause = {};

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      whereClause = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
    } else if (month) {
      const [year, monthNum] = month.split("-");
      const startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
      const endDate = new Date(
        parseInt(year),
        parseInt(monthNum),
        0,
        23,
        59,
        59,
        999
      );

      whereClause = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
    } else {
      const today = new Date();
      const startDate = new Date(today);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(today);
      endDate.setHours(23, 59, 59, 999);

      whereClause = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
    }

    const orders = await prisma.orders.findMany({
      where: whereClause,
      orderBy: { id: "desc" },
      include: {
        items: {
          include: {
            menu: true,
          },
        },
      },
    });
    return NextResponse.json(orders);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "주문 목록 조회 실패" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "주문 내역이 없습니다" },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    const orderDate = getOrderDateKey();

    // 카운터 증가와 주문 생성을 한 트랜잭션으로 묶어 같은 번호가 두 번 나오지 않게 한다.
    const newOrder = await prisma.$transaction(async (tx) => {
      let counter = await tx.dailyOrderCounter.upsert({
        where: { date: orderDate },
        create: { date: orderDate, lastNumber: FIRST_ORDER_NUMBER },
        update: { lastNumber: { increment: 1 } },
      });

      // 시작 번호를 바꾸기 전에 이미 낮은 번호로 시작한 날도 다음 주문부터 시작 번호로 맞춘다.
      if (counter.lastNumber < FIRST_ORDER_NUMBER) {
        counter = await tx.dailyOrderCounter.update({
          where: { date: orderDate },
          data: { lastNumber: FIRST_ORDER_NUMBER },
        });
      }

      return tx.orders.create({
        data: {
          status: OrderStatus.IN_PROGRESS,
          orderDate,
          orderNumber: counter.lastNumber,
          items: {
            create: items.map((i) => ({
              menuId: i.menuId,
              quantity: i.quantity,
              price: i.price,
            })),
          },
        },
        include: {
          items: true,
        },
      });
    });
    broadcast("order-created");

    // 주문은 이미 저장됐으므로 출력 실패는 주문 실패가 아니다. 결과만 함께 돌려준다.
    const print = await printOrderNumber(formatOrderNumber(newOrder.orderNumber));

    return NextResponse.json(
      { ...newOrder, totalAmount, print },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "주문 생성 실패" }, { status: 500 });
  }
}
