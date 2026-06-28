export enum AccountListingStatus {
  PendingReview = 'pending_review',
  PendingOwnerConfirm = 'pending_owner_confirm',
  Listed = 'listed',
  Paused = 'paused',
  Removed = 'removed',
}

export enum OrderStatus {
  PendingGroup = 'pending_group',
  GroupedPendingConfirm = 'grouped_pending_confirm',
  PendingPayment = 'pending_payment',
  PaidPendingDelivery = 'paid_pending_delivery',
  Renting = 'renting',
  DepositPending = 'deposit_pending',
  OwnerPaymentPending = 'owner_payment_pending',
  Completed = 'completed',
  Aftersale = 'aftersale',
  Cancelled = 'cancelled',
  Frozen = 'frozen',
}

export enum ModuleReadyStatus {
  Ready = 'ready',
}
