export type CreateOrderBody = {
  listingId: number;
  tenantId: number;
};

export type BindOrderGroupBody = {
  groupName: string;
  joinLink?: string;
  joinQrUrl?: string;
};

export type UpdateOrderStatusBody = {
  status: string;
  ownerPayoutAmount?: number;
};

export type CancelOrderBody = {
  reason?: string;
};
