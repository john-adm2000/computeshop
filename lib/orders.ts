import { prisma } from "./prisma";

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { product: { select: { slug: true } } },
      },
    },
  });
}
