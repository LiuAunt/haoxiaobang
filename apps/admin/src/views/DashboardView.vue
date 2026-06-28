<template>
  <main class="admin-shell">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">号</span>
        <div>
          <strong>号小帮</strong>
          <small>客服工作台</small>
        </div>
      </div>

      <nav class="nav-list" aria-label="后台导航">
        <button class="nav-item active">订单处理</button>
        <button class="nav-item">账号审核</button>
        <button class="nav-item">群聊绑定</button>
        <button class="nav-item">经营数据</button>
      </nav>

      <div class="user-info">
        <span class="user-name">{{ auth.profile?.nickname }}</span>
        <button class="logout-button" @click="handleLogout">退出</button>
      </div>
    </aside>

    <section class="workspace">
      <header class="topbar">
        <div>
          <p class="eyebrow">当前阶段</p>
          <h1>账号租赁撮合客服管理</h1>
        </div>
        <span class="status-pill" :class="{ online: apiOnline }">{{ apiOnline ? '服务正常' : '服务未连接' }}</span>
      </header>

      <section class="metric-grid" aria-label="核心指标">
        <article class="metric-card"><span>今日访问</span><strong>{{ analytics?.dailyVisits ?? 0 }}</strong></article>
        <article class="metric-card"><span>历史访问</span><strong>{{ analytics?.totalVisits ?? 0 }}</strong></article>
        <article class="metric-card"><span>今日流水</span><strong>{{ analytics?.dailyTurnover ?? '0' }}</strong></article>
        <article class="metric-card"><span>总流水</span><strong>{{ analytics?.totalTurnover ?? '0' }}</strong></article>
        <article class="metric-card"><span>今日净赚</span><strong>{{ analytics?.dailyNetProfit ?? '0' }}</strong></article>
        <article class="metric-card"><span>总净赚</span><strong>{{ analytics?.totalNetProfit ?? '0' }}</strong></article>
        <article class="metric-card"><span>待审核账号</span><strong>{{ accountSummary?.pendingReview ?? 0 }}</strong></article>
        <article class="metric-card"><span>待建群订单</span><strong>{{ orderSummary?.pendingGroup ?? 0 }}</strong></article>
      </section>

      <section class="content-grid">
        <article class="panel">
          <div class="panel-head">
            <h2>账号审核</h2>
            <span>客服确认价格、押金和备注</span>
          </div>

          <div v-if="pendingListings.length" class="review-list">
            <div class="review-row" v-for="listing in pendingListings" :key="listing.id">
              <div class="review-main">
                <strong>{{ listing.title }}</strong>
                <span>{{ listing.platform || '未填写平台' }} · {{ listing.loginMethod || '未填写登录方式' }}</span>
                <p>{{ listing.description || '暂无账号说明' }}</p>
              </div>

              <div class="review-form">
                <label>租金<input v-model.number="listing.rentPrice" type="number" min="0" /></label>
                <label>押金<input v-model.number="listing.depositAmount" type="number" min="0" /></label>
                <label>备注<input v-model="listing.staffRemark" /></label>
                <button class="primary-button" @click="approveListing(listing)">上架</button>
                <button class="plain-button" @click="removeListing(listing)">退回</button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">暂无待审核账号</div>
        </article>

        <article class="panel">
          <div class="panel-head">
            <h2>订单处理</h2>
            <span>按当前状态显示客服操作</span>
          </div>

          <div v-if="orders.length" class="order-list">
            <div class="order-row" v-for="order in orders" :key="order.id">
              <div>
                <strong>{{ order.orderNo }}</strong>
                <span>{{ order.listingTitle }} · {{ orderStatusText[order.status] || order.status }}</span>
                <span>租金 {{ order.rentAmount }} · 押金 {{ order.depositAmount }}</span>
              </div>

              <div v-if="order.status === 'pending_group'" class="group-form">
                <input v-model="order.groupName" placeholder="群名" />
                <input v-model="order.joinLink" placeholder="入群链接" />
                <button class="primary-button" @click="bindGroup(order)">绑定</button>
              </div>

              <div v-else-if="order.status === 'owner_payment_pending'" class="group-form">
                <input v-model.number="order.ownerPayoutAmount" type="number" min="0" placeholder="打款金额" />
                <button class="primary-button" @click="moveOrder(order)">完成打款</button>
              </div>

              <button v-else-if="nextOrderAction(order)" class="primary-button" @click="moveOrder(order)">
                {{ nextOrderAction(order)?.label }}
              </button>
              <span v-else class="done-text">已结束</span>
            </div>
          </div>
          <div v-else class="empty-state">暂无订单</div>
        </article>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiClient } from '../api/client'
import { useAuthStore } from '../stores/auth'

type AccountSummary = { pendingReview: number }
type OrderSummary = { pendingGroup: number }
type AnalyticsSummary = {
  dailyVisits: number
  totalVisits: number
  dailyTurnover: string
  totalTurnover: string
  dailyNetProfit: string
  totalNetProfit: string
}

type AccountListing = {
  id: number
  title: string
  description: string | null
  platform: string | null
  loginMethod: string | null
  rentPrice: number | string
  depositAmount: number | string
  staffRemark: string | null
}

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

const router = useRouter()
const auth = useAuthStore()

const apiOnline = ref(false)
const databaseOnline = ref(false)
const accountSummary = ref<AccountSummary | null>(null)
const orderSummary = ref<OrderSummary | null>(null)
const analytics = ref<AnalyticsSummary | null>(null)
const pendingListings = ref<AccountListing[]>([])
const orders = ref<OrderItem[]>([])

const orderStatusText: Record<string, string> = {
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
}

const nextActions: Record<string, { label: string; status: string }> = {
  grouped_pending_confirm: { label: '确认入群', status: 'pending_payment' },
  pending_payment: { label: '确认收款', status: 'paid_pending_delivery' },
  paid_pending_delivery: { label: '确认交付', status: 'renting' },
  renting: { label: '结束租期', status: 'deposit_pending' },
  deposit_pending: { label: '押金处理完成', status: 'owner_payment_pending' },
  owner_payment_pending: { label: '完成打款', status: 'completed' },
}

async function loadDashboard() {
  try {
    await apiClient.post('/analytics/visit')
    const [health, database, accounts, orderSummaryResponse, analyticsResponse, listings, orderList] = await Promise.all([
      apiClient.get('/health'),
      apiClient.get('/health/database'),
      apiClient.get('/accounts/summary'),
      apiClient.get('/orders/summary'),
      apiClient.get('/analytics/summary'),
      apiClient.get('/accounts/listings', { params: { status: 'pending_review' } }),
      apiClient.get('/orders'),
    ])

    apiOnline.value = health.status === 200
    databaseOnline.value = database.status === 200
    accountSummary.value = accounts.data
    orderSummary.value = orderSummaryResponse.data
    analytics.value = analyticsResponse.data
    pendingListings.value = listings.data.map((listing: AccountListing) => ({
      ...listing,
      rentPrice: Number(listing.rentPrice),
      depositAmount: Number(listing.depositAmount),
    }))
    orders.value = orderList.data.map((order: OrderItem) => ({
      ...order,
      ownerPayoutAmount: Number(order.ownerPayoutAmount) || 0,
      groupName: order.groupName || `号小帮-${order.orderNo}`,
      joinLink: order.joinLink || '',
    }))
  } catch {
    apiOnline.value = false
    databaseOnline.value = false
  }
}

async function reviewListing(listing: AccountListing, status: 'listed' | 'removed') {
  await apiClient.patch(`/accounts/listings/${listing.id}/review`, {
    status,
    rentPrice: Number(listing.rentPrice) || 0,
    depositAmount: Number(listing.depositAmount) || 0,
    staffRemark: listing.staffRemark,
  })
  await loadDashboard()
}

function approveListing(listing: AccountListing) {
  return reviewListing(listing, 'listed')
}

function removeListing(listing: AccountListing) {
  return reviewListing(listing, 'removed')
}

async function bindGroup(order: OrderItem) {
  await apiClient.patch(`/orders/${order.id}/group`, {
    groupName: order.groupName,
    joinLink: order.joinLink,
  })
  await loadDashboard()
}

function nextOrderAction(order: OrderItem) {
  return nextActions[order.status]
}

async function moveOrder(order: OrderItem) {
  const action = nextOrderAction(order)
  if (!action) return

  await apiClient.patch(`/orders/${order.id}/status`, {
    status: action.status,
    ownerPayoutAmount: order.status === 'owner_payment_pending' ? Number(order.ownerPayoutAmount) || 0 : undefined,
  })
  await loadDashboard()
}

function handleLogout() {
  auth.logout()
  router.replace('/login')
}

onMounted(async () => {
  await auth.loadProfile()
  if (!auth.profile) {
    router.replace('/login')
    return
  }
  loadDashboard()
})
</script>

<style scoped>
.admin-shell {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
}

.sidebar {
  background: #0f1a2e;
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  gap: 32px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px;
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #2f6bff;
  color: #fff;
  font-size: 22px;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.brand strong {
  display: block;
  font-size: 18px;
}

.brand small {
  color: #94a3b8;
  font-size: 12px;
}

.nav-list {
  display: grid;
  gap: 4px;
}

.nav-item {
  padding: 10px 12px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}

.nav-item.active {
  background: rgba(47, 107, 255, 0.15);
  color: #2f6bff;
}

.user-info {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px;
  border-top: 1px solid #1e2d44;
}

.user-name {
  font-size: 14px;
  color: #cbd5e1;
}

.logout-button {
  padding: 4px 12px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: transparent;
  color: #94a3b8;
  font-size: 12px;
  cursor: pointer;
}

.workspace {
  padding: 28px 36px;
  background: #f5f7fb;
  overflow-y: auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.eyebrow {
  font-size: 13px;
  color: #64748b;
  margin: 0;
}

.topbar h1 {
  font-size: 24px;
  color: #172033;
  margin: 4px 0 0;
}

.status-pill {
  padding: 6px 16px;
  border-radius: 20px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 13px;
}

.status-pill.online {
  background: #dcfce7;
  color: #16a34a;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.metric-card {
  padding: 20px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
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

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.panel {
  padding: 24px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.panel-head {
  margin-bottom: 20px;
}

.panel-head h2 {
  font-size: 18px;
  color: #172033;
  margin: 0;
}

.panel-head span {
  font-size: 13px;
  color: #94a3b8;
  margin-top: 4px;
}

.review-list,
.order-list {
  display: grid;
  gap: 12px;
}

.review-row,
.order-row {
  padding: 16px;
  border-radius: 8px;
  background: #f8fafc;
}

.review-main strong,
.order-row strong {
  display: block;
  color: #172033;
  margin-bottom: 4px;
}

.review-main span,
.order-row span {
  display: block;
  font-size: 13px;
  color: #64748b;
}

.review-main p {
  font-size: 13px;
  color: #94a3b8;
  margin: 6px 0 0;
}

.review-form,
.group-form {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  margin-top: 12px;
  flex-wrap: wrap;
}

.review-form label {
  font-size: 12px;
  color: #64748b;
  display: grid;
  gap: 4px;
}

input {
  padding: 6px 10px;
  border: 1px solid #dbe3ef;
  border-radius: 6px;
  font-size: 14px;
  color: #172033;
  background: #fff;
}

.primary-button {
  padding: 8px 18px;
  border-radius: 6px;
  border: none;
  background: #2f6bff;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.plain-button {
  padding: 8px 18px;
  border-radius: 6px;
  border: 1px solid #dbe3ef;
  background: #fff;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-size: 14px;
}

.done-text {
  padding: 8px 18px;
  color: #16a34a;
  font-size: 14px;
  font-weight: 500;
}
</style>
