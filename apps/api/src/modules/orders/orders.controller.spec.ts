import { Test, TestingModule } from '@nestjs/testing';
import { ModuleReadyStatus, OrderStatus } from '../../common/business-status';
import { PrismaService } from '../../common/prisma/prisma.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        OrdersService,
        {
          provide: PrismaService,
          useValue: {
            rentalOrder: {
              count: jest.fn().mockResolvedValue(0),
              findMany: jest.fn().mockResolvedValue([]),
              create: jest.fn(),
            },
            accountListing: {
              findUnique: jest.fn(),
            },
            user: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should return orders summary', async () => {
    await expect(controller.getSummary()).resolves.toEqual({
      module: 'orders',
      status: ModuleReadyStatus.Ready,
      pendingGroup: 0,
      defaultOrderStatus: OrderStatus.PendingGroup,
    });
  });
});
