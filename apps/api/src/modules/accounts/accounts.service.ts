import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountListing, AccountListingStatus as PrismaAccountListingStatus } from '@prisma/client';
import { AccountListingStatus, ModuleReadyStatus } from '../../common/business-status';
import { ModuleSummary } from '../../common/module-summary';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateAccountListingBody, ReviewAccountListingBody } from './accounts.dto';

type AccountsSummary = ModuleSummary & {
  pendingReview: number;
  defaultListingStatus: AccountListingStatus;
};

const prismaStatusByApiStatus: Record<AccountListingStatus, PrismaAccountListingStatus> = {
  [AccountListingStatus.PendingReview]: PrismaAccountListingStatus.PendingReview,
  [AccountListingStatus.PendingOwnerConfirm]: PrismaAccountListingStatus.PendingOwnerConfirm,
  [AccountListingStatus.Listed]: PrismaAccountListingStatus.Listed,
  [AccountListingStatus.Paused]: PrismaAccountListingStatus.Paused,
  [AccountListingStatus.Removed]: PrismaAccountListingStatus.Removed,
};

const apiStatusByPrismaStatus: Record<PrismaAccountListingStatus, AccountListingStatus> = {
  [PrismaAccountListingStatus.PendingReview]: AccountListingStatus.PendingReview,
  [PrismaAccountListingStatus.PendingOwnerConfirm]: AccountListingStatus.PendingOwnerConfirm,
  [PrismaAccountListingStatus.Listed]: AccountListingStatus.Listed,
  [PrismaAccountListingStatus.Paused]: AccountListingStatus.Paused,
  [PrismaAccountListingStatus.Removed]: AccountListingStatus.Removed,
};

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<AccountsSummary> {
    const pendingReview = await this.prisma.accountListing.count({
      where: { status: PrismaAccountListingStatus.PendingReview },
    });

    return {
      module: 'accounts',
      status: ModuleReadyStatus.Ready,
      pendingReview,
      defaultListingStatus: AccountListingStatus.PendingReview,
    };
  }

  async listListings(status?: string) {
    const listingStatus = status ? this.toPrismaStatus(status) : undefined;
    const listings = await this.prisma.accountListing.findMany({
      where: listingStatus ? { status: listingStatus } : undefined,
      orderBy: { createdAt: 'desc' },
    });

    return listings.map((listing) => this.toResponse(listing));
  }

  async createListing(body: CreateAccountListingBody) {
    if (!body.ownerId || !body.gameId || !body.title?.trim()) {
      throw new BadRequestException('ownerId、gameId、title 为必填项');
    }

    await this.assertOwnerAndGameExist(body.ownerId, body.gameId);

    const listing = await this.prisma.accountListing.create({
      data: {
        ownerId: body.ownerId,
        gameId: body.gameId,
        title: body.title.trim(),
        description: body.description,
        platform: body.platform,
        loginMethod: body.loginMethod,
        rentPrice: body.rentPrice ?? 0,
        depositAmount: body.depositAmount ?? 0,
        screenshots: body.screenshots,
      },
    });

    return this.toResponse(listing);
  }

  async reviewListing(id: number, body: ReviewAccountListingBody) {
    const listing = await this.prisma.accountListing.findUnique({ where: { id } });

    if (!listing) {
      throw new NotFoundException('账号不存在');
    }

    const updatedListing = await this.prisma.accountListing.update({
      where: { id },
      data: {
        status: body.status ? this.toPrismaStatus(body.status) : undefined,
        rentPrice: body.rentPrice,
        depositAmount: body.depositAmount,
        staffRemark: body.staffRemark,
      },
    });

    return this.toResponse(updatedListing);
  }

  private async assertOwnerAndGameExist(ownerId: number, gameId: number) {
    const [owner, game] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: ownerId } }),
      this.prisma.game.findUnique({ where: { id: gameId } }),
    ]);

    if (!owner) {
      throw new BadRequestException('号主不存在');
    }

    if (!game) {
      throw new BadRequestException('游戏不存在');
    }
  }

  private toPrismaStatus(status: string): PrismaAccountListingStatus {
    const listingStatus = prismaStatusByApiStatus[status as AccountListingStatus];

    if (!listingStatus) {
      throw new BadRequestException('账号状态不正确');
    }

    return listingStatus;
  }

  private toResponse(listing: AccountListing) {
    return {
      id: listing.id,
      ownerId: listing.ownerId,
      gameId: listing.gameId,
      title: listing.title,
      description: listing.description,
      platform: listing.platform,
      loginMethod: listing.loginMethod,
      status: apiStatusByPrismaStatus[listing.status],
      rentPrice: listing.rentPrice.toString(),
      depositAmount: listing.depositAmount.toString(),
      screenshots: listing.screenshots,
      staffRemark: listing.staffRemark,
      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
    };
  }
}
