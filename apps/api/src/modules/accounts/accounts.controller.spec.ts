import { Test, TestingModule } from '@nestjs/testing';
import { AccountListingStatus, ModuleReadyStatus } from '../../common/business-status';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AccountsController } from './accounts.controller';
import { AccountsService } from './accounts.service';

describe('AccountsController', () => {
  let controller: AccountsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AccountsController],
      providers: [
        AccountsService,
        {
          provide: PrismaService,
          useValue: {
            accountListing: {
              count: jest.fn().mockResolvedValue(0),
              findMany: jest.fn().mockResolvedValue([]),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
            user: {
              findUnique: jest.fn(),
            },
            game: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    controller = module.get<AccountsController>(AccountsController);
  });

  it('should return accounts summary', async () => {
    await expect(controller.getSummary()).resolves.toEqual({
      module: 'accounts',
      status: ModuleReadyStatus.Ready,
      pendingReview: 0,
      defaultListingStatus: AccountListingStatus.PendingReview,
    });
  });
});
