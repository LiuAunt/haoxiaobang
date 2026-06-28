import type { Prisma } from '@prisma/client';
import { AccountListingStatus } from '../../common/business-status';

export type CreateAccountListingBody = {
  ownerId: number;
  gameId: number;
  title: string;
  description?: string;
  platform?: string;
  loginMethod?: string;
  rentPrice?: number;
  depositAmount?: number;
  screenshots?: Prisma.InputJsonValue;
};

export type ReviewAccountListingBody = {
  status?: AccountListingStatus;
  rentPrice?: number;
  depositAmount?: number;
  staffRemark?: string;
};
