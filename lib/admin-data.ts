import { connection } from "next/server";
import { prisma } from "./prisma";

export async function getDashboardStats() {
  await connection();
  const [revenue, orders, ordersToday, pendingOrders, products, lowStock, recentOrders] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
      prisma.order.count(),
      prisma.order.count({
        where: { createdAt: { gte: startOfToday() } },
      }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.product.count({ where: { active: true } }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 8,
        select: {
          id: true,
          name: true,
          slug: true,
          stock: true,
          price: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { items: { select: { quantity: true } } },
      }),
    ]);

  return {
    revenue: revenue._sum.total ?? 0,
    orders,
    ordersToday,
    pendingOrders,
    products,
    lowStock,
    recentOrders,
  };
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;
export type OrderStatusFilter = (typeof ORDER_STATUSES)[number] | "ALL";

export async function getAdminOrders(opts: {
  status?: string;
  q?: string;
  page?: number;
}) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = 20;
  const status = ORDER_STATUSES.includes(opts.status as never)
    ? (opts.status as (typeof ORDER_STATUSES)[number])
    : undefined;
  const q = opts.q?.trim();

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" as const } },
            { customerName: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { items: { select: { quantity: true } } },
    }),
  ]);

  return { orders, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function getAdminOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });
}

export async function getAdminProducts(opts: { q?: string; page?: number }) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = 25;
  const q = opts.q?.trim();

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { sku: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
        _count: { select: { orderItems: true } },
      },
    }),
  ]);

  return { products, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function getAdminProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      brand: true,
      images: { orderBy: { sortOrder: "asc" } },
      specs: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getAdminFormOptions() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }],
      select: { id: true, name: true, slug: true, parentId: true },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return { categories, brands };
}
