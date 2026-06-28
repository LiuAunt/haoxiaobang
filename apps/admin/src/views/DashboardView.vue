<template>
  <section>
    <section class="metric-grid">
      <article class="metric-card"><span>今日访问</span><strong>{{ data.dailyVisits }}</strong></article>
      <article class="metric-card"><span>历史访问</span><strong>{{ data.totalVisits }}</strong></article>
      <article class="metric-card"><span>今日流水</span><strong>{{ data.dailyTurnover }}</strong></article>
      <article class="metric-card"><span>总流水</span><strong>{{ data.totalTurnover }}</strong></article>
      <article class="metric-card"><span>今日净赚</span><strong>{{ data.dailyNetProfit }}</strong></article>
      <article class="metric-card"><span>总净赚</span><strong>{{ data.totalNetProfit }}</strong></article>
      <article class="metric-card highlight"><span>待审核账号</span><strong>{{ data.pendingReview }}</strong></article>
      <article class="metric-card highlight"><span>待建群订单</span><strong>{{ data.pendingGroup }}</strong></article>
    </section>

    <section class="summary-grid">
      <article class="panel">
        <div class="panel-head">
          <h2>模块状态</h2>
        </div>
        <div class="status-list">
          <div class="status-row">
            <span>后端服务</span>
            <span class="badge" :class="apiOnline ? 'on' : 'off'">{{ apiOnline ? '正常' : '离线' }}</span>
          </div>
          <div class="status-row">
            <span>数据库</span>
            <span class="badge" :class="databaseOnline ? 'on' : 'off'">{{ databaseOnline ? '正常' : '离线' }}</span>
          </div>
          <div class="status-row">
            <span>账号模块</span>
            <span class="badge on">正常</span>
          </div>
          <div class="status-row">
            <span>订单模块</span>
            <span class="badge on">正常</span>
          </div>
        </div>
      </article>
    </section>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { apiClient } from '../api/client'

const data = reactive({
  dailyVisits: 0,
  totalVisits: 0,
  dailyTurnover: '0',
  totalTurnover: '0',
  dailyNetProfit: '0',
  totalNetProfit: '0',
  pendingReview: 0,
  pendingGroup: 0,
})

const apiOnline = ref(false)
const databaseOnline = ref(false)

async function load() {
  try {
    await apiClient.post('/analytics/visit')
    const [health, database, accounts, orders, analytics] = await Promise.all([
      apiClient.get('/health'),
      apiClient.get('/health/database'),
      apiClient.get('/accounts/summary'),
      apiClient.get('/orders/summary'),
      apiClient.get('/analytics/summary'),
    ])
    apiOnline.value = health.status === 200
    databaseOnline.value = database.status === 200
    data.dailyVisits = analytics.data.dailyVisits
    data.totalVisits = analytics.data.totalVisits
    data.dailyTurnover = analytics.data.dailyTurnover
    data.totalTurnover = analytics.data.totalTurnover
    data.dailyNetProfit = analytics.data.dailyNetProfit
    data.totalNetProfit = analytics.data.totalNetProfit
    data.pendingReview = accounts.data.pendingReview
    data.pendingGroup = orders.data.pendingGroup
  } catch {
    apiOnline.value = false
    databaseOnline.value = false
  }
}

onMounted(load)
</script>

<style scoped>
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

.metric-card.highlight {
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

.summary-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.panel {
  padding: 24px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.panel-head {
  margin-bottom: 16px;
}

.panel-head h2 {
  font-size: 18px;
  color: #172033;
  margin: 0;
}

.status-list {
  display: grid;
  gap: 12px;
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: 14px;
  color: #475569;
}

.status-row:last-child {
  border-bottom: none;
}

.badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.badge.on {
  background: #dcfce7;
  color: #16a34a;
}

.badge.off {
  background: #fee2e2;
  color: #dc2626;
}
</style>
