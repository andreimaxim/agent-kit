export async function syncOrders(prisma: any) { return prisma.order.findMany({ take: 100 }); }
