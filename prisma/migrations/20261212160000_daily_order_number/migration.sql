-- AlterTable
ALTER TABLE "Orders" ADD COLUMN "orderDate" TEXT;
ALTER TABLE "Orders" ADD COLUMN "orderNumber" INTEGER;

-- CreateTable
CREATE TABLE "DailyOrderCounter" (
    "date" TEXT NOT NULL PRIMARY KEY,
    "lastNumber" INTEGER NOT NULL DEFAULT 0
);

-- CreateIndex
CREATE UNIQUE INDEX "Orders_orderDate_orderNumber_key" ON "Orders"("orderDate", "orderNumber");

