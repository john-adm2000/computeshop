import { prisma } from "./prisma";

export async function getCustomerOrders(customerId: string) {
  return prisma.order.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { quantity: true } } },
  });
}

export async function getCustomerOrder(customerId: string, orderNumber: string) {
  return prisma.order.findFirst({
    where: { customerId, orderNumber },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: { product: { select: { slug: true } } },
      },
    },
  });
}

export async function getCustomerAddresses(customerId: string) {
  return prisma.customerAddress.findMany({
    where: { customerId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
}
