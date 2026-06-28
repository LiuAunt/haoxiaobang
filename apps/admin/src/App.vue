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

const apiBaseUrl = 'http://localhost:3000'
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
    await fetch(`${apiBaseUrl}/analytics/visit`, { method: 'POST' })
    const [health, database, accounts, orderSummaryResponse, analyticsResponse, listings, orderList] = await Promise.all([
      fetch(`${apiBaseUrl}/health`),
      fetch(`${apiBaseUrl}/health/database`),
      fetch(`${apiBaseUrl}/accounts/summary`),
      fetch(`${apiBaseUrl}/orders/summary`),
      fetch(`${apiBaseUrl}/analytics/summary`),
      fetch(`${apiBaseUrl}/accounts/listings?status=pending_review`),
      fetch(`${apiBaseUrl}/orders`),
    ])

    apiOnline.value = health.ok
    databaseOnline.value = database.ok
    accountSummary.value = await accounts.json()
    orderSummary.value = await orderSummaryResponse.json()
    analytics.value = await analyticsResponse.json()
    pendingListings.value = (await listings.json()).map((listing: AccountListing) => ({
      ...listing,
      rentPrice: Number(listing.rentPrice),
      depositAmount: Number(listing.depositAmount),
    }))
    orders.value = (await orderList.json()).map((order: OrderItem) => ({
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
  await fetch(`${apiBaseUrl}/accounts/listings/${listing.id}/review`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status,
      rentPrice: Number(listing.rentPrice) || 0,
      depositAmount: Number(listing.depositAmount) || 0,
      staffRemark: listing.staffRemark,
    }),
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
  await fetch(`${apiBaseUrl}/orders/${order.id}/group`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      groupName: order.groupName,
      joinLink: order.joinLink,
    }),
  })
  await loadDashboard()
}

function nextOrderAction(order: OrderItem) {
  return nextActions[order.status]
}

async function moveOrder(order: OrderItem) {
  const action = nextOrderAction(order)
  if (!action) return

  await fetch(`${apiBaseUrl}/orders/${order.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: action.status,
      ownerPayoutAmount: order.status === 'owner_payment_pending' ? Number(order.ownerPayoutAmount) || 0 : undefined,
    }),
  })
  await loadDashboard()
}

onMounted(loadDashboard)
</script>
