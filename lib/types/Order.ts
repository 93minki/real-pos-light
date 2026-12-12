import { Menu } from "./Menu";

export type OrderItem = {
  id: number;
  menu: Menu;
  quantity: number;
  price: number;
};

export type Order = {
  id: number;
  status: string;
  orderDate: string | null;
  orderNumber: number | null;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
};
