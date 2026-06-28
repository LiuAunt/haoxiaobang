import { Injectable } from '@nestjs/common';
import { OrderStatus as PrismaOrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [dailyVisits, totalVisits, dailyFinance, totalFinance] = await Promise.all([
      this.prisma.operationLog.count({
        where: { targetType: 'app', action: 'visit', createdAt: { gte: todayStart } },
      }),
      this.prisma.operationLog.count({
        where: { targetType: 'app', action: 'visit' },
      }),
      this.prisma.rentalOrder.aggregate({
        where: {
          status: PrismaOrderStatus.Completed,
          completedAt: { gte: todayStart },
        },
        _sum: {
          rentAmount: true,
          ownerPayoutAmount: true,
        },
      }),
      this.prisma.rentalOrder.aggregate({
        where: { status: PrismaOrderStatus.Completed },
        _sum: {
          rentAmount: true,
          ownerPayoutAmount: true,
        },
      }),
    ]);

    const dailyTurnover = dailyFinance._sum.rentAmount ?? new Prisma.Decimal(0);
    const totalTurnover = totalFinance._sum.rentAmount ?? new Prisma.Decimal(0);
    const dailyOwnerPayout = dailyFinance._sum.ownerPayoutAmount ?? new Prisma.Decimal(0);
    const totalOwnerPayout = totalFinance._sum.ownerPayoutAmount ?? new Prisma.Decimal(0);

    return {
      dailyVisits,
      totalVisits,
      dailyTurnover: dailyTurnover.toString(),
      totalTurnover: totalTurnover.toString(),
      dailyNetProfit: dailyTurnover.minus(dailyOwnerPayout).toString(),
      totalNetProfit: totalTurnover.minus(totalOwnerPayout).toString(),
    };
  }

  async recordVisit() {
    await this.prisma.operationLog.create({
      data: {
        targetType: 'app',
        targetId: 0,
        action: 'visit',
      },
    });

    return { status: 'ok' };
  }
}
