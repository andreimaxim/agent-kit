export async function monthlyRevenue(prisma: any) {
  return prisma.$queryRaw`SELECT date_trunc('month', created_at), sum(amount_cents) FROM orders GROUP BY 1`;
}
