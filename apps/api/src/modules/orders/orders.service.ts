import { BadRequestException, Injectable } from '@nestjs/common';
import {
  AccountListingStatus as PrismaAccountListingStatus,
  OrderGroupStatus as PrismaOrderGroupStatus,
  OrderStatus as PrismaOrderStatus,
  RentalOrder,
} from '@prisma/client';
import { ModuleReadyStatus, OrderStatus } from '../../common/business-status';
import { ModuleSummary } from '../../common/module-summary';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  BindOrderGroupBody,
  CancelOrderBody,
  CreateOrderBody,
  UpdateOrderStatusBody,
} from './orders.dto';

type OrdersSummary = ModuleSummary & {
  pendingGroup: number;
  defaultOrderStatus: OrderStatus;
};

type OrderWithDetails = RentalOrder & {
  listing?: { title: string };
  group?: { groupName: string | null; joinLink: string | null; joinQrUrl: string | null } | null;
};

type ListOrdersQuery = {
  status?: string;
  tenantId?: number;
  ownerId?: number;
};

const prismaStatusByApiStatus: Record<OrderStatus, PrismaOrderStatus> = {
  [OrderStatus.PendingGroup]: PrismaOrderStatus.PendingGroup,
  [OrderStatus.GroupedPendingConfirm]: PrismaOrderStatus.GroupedPendingConfirm,
  [OrderStatus.PendingPayment]: PrismaOrderStatus.PendingPayment,
  [OrderStatus.PaidPendingDelivery]: PrismaOrderStatus.PaidPendingDelivery,
  [OrderStatus.Renting]: PrismaOrderStatus.Renting,
  [OrderStatus.DepositPending]: PrismaOrderStatus.DepositPending,
  [OrderStatus.OwnerPaymentPending]: PrismaOrderStatus.OwnerPaymentPending,
  [OrderStatus.Completed]: PrismaOrderStatus.Completed,
  [OrderStatus.Aftersale]: PrismaOrderStatus.Aftersale,
  [OrderStatus.Cancelled]: PrismaOrderStatus.Cancelled,
  [OrderStatus.Frozen]: PrismaOrderStatus.Frozen,
};

const apiStatusByPrismaStatus: Record<PrismaOrderStatus, OrderStatus> = {
  [PrismaOrderStatus.PendingGroup]: OrderStatus.PendingGroup,
  [PrismaOrderStatus.GroupedPendingConfirm]: OrderStatus.GroupedPendingConfirm,
  [PrismaOrderStatus.PendingPayment]: OrderStatus.PendingPayment,
  [PrismaOrderStatus.PaidPendingDelivery]: OrderStatus.PaidPendingDelivery,
  [PrismaOrderStatus.Renting]: OrderStatus.Renting,
  [PrismaOrderStatus.DepositPending]: OrderStatus.DepositPending,
  [PrismaOrderStatus.OwnerPaymentPending]: OrderStatus.OwnerPaymentPending,
  [PrismaOrderStatus.Completed]: OrderStatus.Completed,
  [PrismaOrderStatus.Aftersale]: OrderStatus.Aftersale,
  [PrismaOrderStatus.Cancelled]: OrderStatus.Cancelled,
  [PrismaOrderStatus.Frozen]: OrderStatus.Frozen,
};

const terminalStatuses = new Set<PrismaOrderStatus>([
  PrismaOrderStatus.Completed,
  PrismaOrderStatus.Cancelled,
  PrismaOrderStatus.Frozen,
]);

const nextStatusesByStatus: Partial<Record<PrismaOrderStatus, PrismaOrderStatus[]>> = {
  [PrismaOrderStatus.PendingGroup]: [PrismaOrderStatus.Cancelled],
  [PrismaOrderStatus.GroupedPendingConfirm]: [PrismaOrderStatus.PendingPayment, PrismaOrderStatus.Cancelled],
  [PrismaOrderStatus.PendingPayment]: [PrismaOrderStatus.PaidPendingDelivery, PrismaOrderStatus.Cancelled],
  [PrismaOrderStatus.PaidPendingDelivery]: [PrismaOrderStatus.Renting, PrismaOrderStatus.Aftersale],
  [PrismaOrderStatus.Renting]: [PrismaOrderStatus.DepositPending, PrismaOrderStatus.Aftersale, PrismaOrderStatus.Cancelled],
  [PrismaOrderStatus.DepositPending]: [PrismaOrderStatus.OwnerPaymentPending, PrismaOrderStatus.Aftersale],
  [PrismaOrderStatus.OwnerPaymentPending]: [PrismaOrderStatus.Completed, PrismaOrderStatus.Aftersale],
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<OrdersSummary> {
    const pendingGroup = await this.prisma.rentalOrder.count({
      where: { status: PrismaOrderStatus.PendingGroup },
    });

    return {
      module: 'orders',
      status: ModuleReadyStatus.Ready,
      pendingGroup,
      defaultOrderStatus: OrderStatus.PendingGroup,
    };
  }

  async listOrders(query: ListOrdersQuery = {}) {
    const orderStatus = query.status ? this.toPrismaStatus(query.status) : undefined;
    const orders = await this.prisma.rentalOrder.findMany({
      where: {
        status: orderStatus,
        tenantId: query.tenantId,
        ownerId: query.ownerId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        listing: true,
        group: true,
      },
    });

    return orders.map((order) => this.toResponse(order));
  }

  async createOrder(body: CreateOrderBody) {
    if (!body.listingId || !body.tenantId) {
      throw new BadRequestException('listingId and tenantId are required');
    }

    const [listing, tenant] = await Promise.all([
      this.prisma.accountListing.findUnique({ where: { id: body.listingId } }),
      this.prisma.user.findUnique({ where: { id: body.tenantId } }),
    ]);

    if (!listing) {
      throw new BadRequestException('listing not found');
    }

    if (listing.status !== PrismaAccountListingStatus.Listed) {
      throw new BadRequestException('listing is not listed');
    }

    if (!tenant) {
      throw new BadRequestException('tenant not found');
    }

    const order = await this.prisma.rentalOrder.create({
      data: {
        orderNo: await this.createOrderNo(),
        listingId: listing.id,
        ownerId: listing.ownerId,
        tenantId: tenant.id,
        rentAmount: listing.rentPrice,
        depositAmount: listing.depositAmount,
        group: {
          create: {},
        },
      },
      include: {
        listing: true,
        group: true,
      },
    });

    return this.toResponse(order);
  }

  async bindGroup(id: number, body: BindOrderGroupBody) {
    if (!body.groupName?.trim()) {
      throw new BadRequestException('groupName is required');
    }

    const order = await this.prisma.rentalOrder.findUnique({ where: { id } });

    if (!order) {
      throw new BadRequestException('order not found');
    }

    if (order.status !== PrismaOrderStatus.PendingGroup) {
      throw new BadRequestException('order status cannot bind group');
    }

    const updatedOrder = await this.prisma.rentalOrder.update({
      where: { id },
      data: {
        status: PrismaOrderStatus.GroupedPendingConfirm,
        group: {
          upsert: {
            create: {
              groupName: body.groupName.trim(),
              joinLink: body.joinLink,
              joinQrUrl: body.joinQrUrl,
              status: PrismaOrderGroupStatus.WaitingJoin,
              boundAt: new Date(),
            },
            update: {
              groupName: body.groupName.trim(),
              joinLink: body.joinLink,
              joinQrUrl: body.joinQrUrl,
              status: PrismaOrderGroupStatus.WaitingJoin,
              boundAt: new Date(),
            },
          },
        },
      },
      include: {
        listing: true,
        group: true,
      },
    });

    return this.toResponse(updatedOrder);
  }

  async updateStatus(id: number, body: UpdateOrderStatusBody) {
    const nextStatus = this.toPrismaStatus(body.status);
    const order = await this.prisma.rentalOrder.findUnique({ where: { id } });

    if (!order) {
      throw new BadRequestException('order not found');
    }

    const allowedStatuses = nextStatusesByStatus[order.status] ?? [];

    if (!allowedStatuses.includes(nextStatus)) {
      throw new BadRequestException('order status transition is not allowed');
    }

    const updatedOrder = await this.prisma.rentalOrder.update({
      where: { id },
      data: {
        status: nextStatus,
        ownerPayoutAmount: body.ownerPayoutAmount,
        completedAt: nextStatus === PrismaOrderStatus.Completed ? new Date() : undefined,
        endsAt: nextStatus === PrismaOrderStatus.Cancelled ? new Date() : undefined,
      },
      include: {
        listing: true,
        group: true,
      },
    });

    return this.toResponse(updatedOrder);
  }

  async cancelOrder(id: number, body: CancelOrderBody) {
    const order = await this.prisma.rentalOrder.findUnique({ where: { id } });

    if (!order) {
      throw new BadRequestException('order not found');
    }

    if (terminalStatuses.has(order.status)) {
      throw new BadRequestException('订单已结束，无法取消');
    }

    const updatedOrder = await this.prisma.rentalOrder.update({
      where: { id },
      data: {
        status: PrismaOrderStatus.Cancelled,
        endsAt: new Date(),
      },
      include: {
        listing: true,
        group: true,
      },
    });

    if (body.reason) {
      await this.prisma.operationLog.create({
        data: {
          actorId: order.staffId,
          targetType: 'rental_order',
          targetId: id,
          action: 'cancel',
          remark: body.reason,
        },
      });
    }

    return this.toResponse(updatedOrder);
  }

  async freezeOrder(id: number) {
    const order = await this.prisma.rentalOrder.findUnique({ where: { id } });

    if (!order) {
      throw new BadRequestException('order not found');
    }

    if (terminalStatuses.has(order.status)) {
      throw new BadRequestException('订单已结束，无法冻结');
    }

    const updatedOrder = await this.prisma.rentalOrder.update({
      where: { id },
      data: { status: PrismaOrderStatus.Frozen },
      include: {
        listing: true,
        group: true,
      },
    });

    return this.toResponse(updatedOrder);
  }

  async unfreezeOrder(id: number) {
    const order = await this.prisma.rentalOrder.findUnique({ where: { id } });

    if (!order) {
      throw new BadRequestException('order not found');
    }

    if (order.status !== PrismaOrderStatus.Frozen) {
      throw new BadRequestException('订单未冻结');
    }

    const updatedOrder = await this.prisma.rentalOrder.update({
      where: { id },
      data: { status: PrismaOrderStatus.PendingGroup },
      include: {
        listing: true,
        group: true,
      },
    });

    return this.toResponse(updatedOrder);
  }

  private async createOrderNo() {
    const now = new Date();
    const datePart = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('');
    const count = await this.prisma.rentalOrder.count();

    return `HX-${datePart}-${String(count + 1).padStart(4, '0')}`;
  }

  private toPrismaStatus(status: string): PrismaOrderStatus {
    const orderStatus = prismaStatusByApiStatus[status as OrderStatus];

    if (!orderStatus) {
      throw new BadRequestException('order status is invalid');
    }

    return orderStatus;
  }

  private toResponse(order: OrderWithDetails) {
    return {
      id: order.id,
      orderNo: order.orderNo,
      listingId: order.listingId,
      listingTitle: order.listing?.title,
      ownerId: order.ownerId,
      tenantId: order.tenantId,
      staffId: order.staffId,
      status: apiStatusByPrismaStatus[order.status],
      rentAmount: order.rentAmount.toString(),
      depositAmount: order.depositAmount.toString(),
      ownerPayoutAmount: order.ownerPayoutAmount.toString(),
      groupName: order.group?.groupName ?? null,
      joinLink: order.group?.joinLink ?? null,
      joinQrUrl: order.group?.joinQrUrl ?? null,
      startsAt: order.startsAt,
      endsAt: order.endsAt,
      completedAt: order.completedAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
