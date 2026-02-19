import { prisma } from './prisma';

export async function createAuditLog(
  customerId: string,
  userId: string,
  action: string,
  beforeData?: any,
  afterData?: any
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      customerId,
      userId,
      action,
      beforeData: beforeData || null,
      afterData: afterData || null,
    },
  });
}

export async function getAuditLogs(customerId: string, limit = 100) {
  return prisma.auditLog.findMany({
    where: { customerId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
