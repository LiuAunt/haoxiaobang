<template>
  <section>
    <section class="metric-row">
      <article class="metric-card"><span>待建群</span><strong>{{ summary.pendingGroup }}</strong></article>
    </section>

    <article class="panel">
      <div class="panel-head">
        <h2>订单列表</h2>
        <button class="refresh-button" @click="load">刷新</button>
      </div>

      <div v-if="orders.length" class="order-list">
        <div class="order-row" v-for="order in orders" :key="order.id">
          <div class="order-info">
            <strong>{{ order.orderNo }}</strong>
            <span class="order-meta">{{ order.listingTitle }}</span>
            <span class="order-meta">{{ statusText[order.status] || order.status }}</span>
            <span class="order-meta">租金 {{ order.rentAmount }} · 押金 {{ order.depositAmount }}</span>
          </div>

          <div class="order-actions">
            <template v-if="order.status === 'pending_group'">
              <input v-model="order.groupName" placeholder="群名" class="action-input" />
              <input v-model="order.joinLink" placeholder="入群链接" class="action-input" />
              <button class="primary-button" @click="bindGroup(order)">绑定</button>
            </template>

            <template v-else-if="order.status === 'owner_payment_pending'">
              <input v-model.number="order.ownerPayoutAmount" type="number" min="0" placeholder="打款金额" class="action-input" />
              <button class="primary-button" @click="moveOrder(order)">完成打款</button>
            </template>

            <template v-else>
              <button v-if="nextAction(order)" class="primary-button" @click="moveOrder(order)">
                {{ nextAction(order)?.label }}
              </button>
              <span v-else-if="terminalStatuses.includes(order.status)" class="done-badge">{{ statusText[order.status] }}</span>
            </template>

            <template v-if="order.status === 'frozen'">
              <button class="warning-button" @click="unfreezeOrder(order)">解冻</button>
            </template>
            <template v-if="!terminalStatuses.includes(order.status) && order.status !== 'pending_group'">
              <button class="danger-button" @click="handleCancel(order)">取消</button>
              <button v-if="order.status !== 'frozen'" class="warning-button" @click="handleFreeze(order)">冻结</button>
            </template>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">暂无订单</div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { apiClient } from '../api/client'

type OrderItem = {
  id: number
  orderNo: string
  listingTitle: string
  status: string
  rentAmount: string
  depositAmount: string
  ownerPayoutAmount: number | string
  groupName?: string
  joinLink?: string
}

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

const terminalStatuses = ['completed', 'cancelled', 'frozen']

const nextActions: Record<string, { label: string; status: string }> = {
  grouped_pending_confirm: { label: '确认入群', status: 'pending_payment' },
  pending_payment: { label: '确认收款', status: 'paid_pending_delivery' },
  paid_pending_delivery: { label: '确认交付', status: 'renting' },
  renting: { label: '结束租期', status: 'deposit_pending' },
  deposit_pending: { label: '押金处理完成', status: 'owner_payment_pending' },
  owner_payment_pending: { label: '完成打款', status: 'completed' },
}

const summary = ref({ pendingGroup: 0 })
const orders = ref<OrderItem[]>([])

async function load() {
  const [summaryRes, orderRes] = await Promise.all([
    apiClient.get('/orders/summary'),
    apiClient.get('/orders'),
  ])
  summary.value = summaryRes.data
  orders.value = orderRes.data.map((order: OrderItem) => ({
    ...order,
    ownerPayoutAmount: Number(order.ownerPayoutAmount) || 0,
    groupName: order.groupName || `号小帮-${order.orderNo}`,
    joinLink: order.joinLink || '',
  }))
}

async function bindGroup(order: OrderItem) {
  await apiClient.patch(`/orders/${order.id}/group`, {
    groupName: order.groupName,
    joinLink: order.joinLink,
  })
  await load()
}

function nextAction(order: OrderItem) {
  return nextActions[order.status]
}

async function moveOrder(order: OrderItem) {
  const action = nextAction(order)
  if (!action) return

  await apiClient.patch(`/orders/${order.id}/status`, {
    status: action.status,
    ownerPayoutAmount: order.status === 'owner_payment_pending' ? Number(order.ownerPayoutAmount) || 0 : undefined,
  })
  await load()
}

async function handleCancel(order: OrderItem) {
  const reason = window.prompt('取消原因（可选）：')
  await apiClient.patch(`/orders/${order.id}/cancel`, { reason: reason || undefined })
  await load()
}

async function handleFreeze(order: OrderItem) {
  await apiClient.patch(`/orders/${order.id}/freeze`)
  await load()
}

async function unfreezeOrder(order: OrderItem) {
  await apiClient.patch(`/orders/${order.id}/unfreeze`)
  await load()
}

onMounted(load)
</script>

<style scoped>
.metric-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.metric-card {
  padding: 20px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border-left: 4px solid #2f6bff;
}

.metric-card span {
  display: block;
  font-size: 13px;
  color: #64748b;
  margin-bottom: 8px;
}

.metric-card strong {
  font-size: 28px;
  color: #172033;
}

.panel {
  padding: 24px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.panel-head h2 {
  font-size: 18px;
  color: #172033;
  margin: 0;
}

.refresh-button {
  padding: 6px 16px;
  border-radius: 6px;
  border: 1px solid #dbe3ef;
  background: #fff;
  color: #2f6bff;
  font-size: 13px;
  cursor: pointer;
}

.order-list {
  display: grid;
  gap: 12px;
}

.order-row {
  padding: 20px;
  border-radius: 8px;
  background: #f8fafc;
}

.order-info strong {
  display: block;
  color: #172033;
  font-size: 15px;
  margin-bottom: 6px;
}

.order-meta {
  display: inline-block;
  margin-right: 16px;
  font-size: 13px;
  color: #64748b;
}

.order-actions {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  margin-top: 12px;
}

.action-input {
  padding: 6px 10px;
  border: 1px solid #dbe3ef;
  border-radius: 6px;
  font-size: 14px;
  color: #172033;
  background: #fff;
  width: 140px;
}

.primary-button {
  padding: 8px 18px;
  border-radius: 6px;
  border: none;
  background: #2f6bff;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.warning-button {
  padding: 8px 18px;
  border-radius: 6px;
  border: none;
  background: #f59e0b;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.danger-button {
  padding: 8px 18px;
  border-radius: 6px;
  border: none;
  background: #ef4444;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.done-badge {
  padding: 6px 14px;
  border-radius: 6px;
  background: #dcfce7;
  color: #16a34a;
  font-size: 13px;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-size: 14px;
}
</style>
