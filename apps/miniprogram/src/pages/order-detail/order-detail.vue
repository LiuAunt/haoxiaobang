<template>
  <view class="page">
    <view v-if="order" class="detail">
      <view class="card">
        <text class="label">订单编号</text>
        <text class="value">{{ order.orderNo }}</text>
      </view>

      <view class="card">
        <text class="label">账号</text>
        <text class="value">{{ order.listingTitle }}</text>
      </view>

      <view class="card">
        <text class="label">状态</text>
        <text class="value status">{{ statusText[order.status] || order.status }}</text>
      </view>

      <view class="card">
        <text class="label">租金</text>
        <text class="value price">{{ order.rentAmount }}</text>
      </view>

      <view class="card">
        <text class="label">押金</text>
        <text class="value price">{{ order.depositAmount }}</text>
      </view>

      <view v-if="order.groupName" class="card">
        <text class="label">群聊</text>
        <text class="value">{{ order.groupName }}</text>
        <text v-if="order.joinLink" class="link" @click="copyLink(order.joinLink)">复制入群链接</text>
      </view>

      <view v-if="order.createdAt" class="card">
        <text class="label">创建时间</text>
        <text class="value">{{ order.createdAt }}</text>
      </view>
    </view>

    <view v-else class="empty">
      <text>订单不存在</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { api } from '../../api/client'

type OrderDetail = {
  id: number
  orderNo: string
  listingTitle: string
  status: string
  rentAmount: string
  depositAmount: string
  groupName: string | null
  joinLink: string | null
  createdAt: string
}

const order = ref<OrderDetail | null>(null)

const statusText: Record<string, string> = {
  pending_group: '待建群',
  grouped_pending_confirm: '待确认入群',
  pending_payment: '待收款',
  paid_pending_delivery: '待交付账号',
  renting: '租赁中',
  deposit_pending: '待处理押金',
  owner_payment_pending: '待给号主打款',
  completed: '已完成',
  aftersale: '售后中',
  cancelled: '已取消',
  frozen: '已冻结',
}

function copyLink(text: string) {
  uni.setClipboardData({ data: text })
  uni.showToast({ title: '已复制', icon: 'none' })
}

onLoad((options) => {
  const orderId = options?.id
  if (!orderId) return

  api.get<OrderDetail[]>(`/orders?tenantId=&ownerId=`).then((orders) => {
    const found = orders.find((o) => o.id === Number(orderId))
    order.value = found || null
  })
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: #f5f7fb;
}

.detail {
  display: grid;
  gap: 16rpx;
}

.card {
  padding: 28rpx;
  border-radius: 12rpx;
  background: #fff;
}

.label {
  display: block;
  font-size: 24rpx;
  color: #94a3b8;
  margin-bottom: 8rpx;
}

.value {
  display: block;
  font-size: 28rpx;
  color: #172033;
}

.value.status {
  color: #2f6bff;
  font-weight: 600;
}

.value.price {
  color: #e03131;
  font-weight: 700;
  font-size: 32rpx;
}

.link {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #2f6bff;
}

.empty {
  text-align: center;
  padding: 80rpx;
  color: #94a3b8;
  font-size: 28rpx;
}
</style>
