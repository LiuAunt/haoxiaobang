<template>
  <section>
    <section class="metric-row">
      <article class="metric-card"><span>待建群订单</span><strong>{{ summary.pendingGroup }}</strong></article>
    </section>

    <article class="panel">
      <div class="panel-head">
        <h2>群聊绑定</h2>
        <span class="panel-desc">为待建群状态的订单绑定微信群</span>
        <button class="refresh-button" @click="load">刷新</button>
      </div>

      <div v-if="orders.length" class="group-list">
        <div class="group-row" v-for="order in orders" :key="order.id">
          <div class="group-info">
            <strong>{{ order.orderNo }}</strong>
            <span>{{ order.listingTitle }}</span>
          </div>

          <div class="group-form">
            <label>群名称<input v-model="order.groupName" placeholder="如：号小帮-HX202606280001" /></label>
            <label>入群链接<input v-model="order.joinLink" placeholder="微信群二维码或链接" /></label>
            <button class="primary-button" @click="bindGroup(order)">绑定群聊</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">暂无待建群订单</div>
    </article>

    <article class="panel" style="margin-top: 20px">
      <div class="panel-head">
        <h2>已绑定群聊</h2>
      </div>

      <div v-if="boundOrders.length" class="bound-list">
        <div class="bound-row" v-for="order in boundOrders" :key="order.id">
          <div>
            <strong>{{ order.orderNo }}</strong>
            <span>{{ order.listingTitle }}</span>
          </div>
          <div class="group-links">
            <span>{{ order.groupName }}</span>
            <a v-if="order.joinLink" :href="order.joinLink" target="_blank" class="link">打开入群链接</a>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">暂无已绑定群聊</div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { apiClient } from '../api/client'

type OrderWithGroup = {
  id: number
  orderNo: string
  listingTitle: string
  status: string
  groupName: string | null
  joinLink: string | null
}

const summary = ref({ pendingGroup: 0 })
const allOrders = ref<OrderWithGroup[]>([])

const orders = computed(() => allOrders.value.filter((o) => o.status === 'pending_group'))
const boundOrders = computed(() => allOrders.value.filter((o) => o.status !== 'pending_group' && o.groupName))

async function load() {
  const [summaryRes, orderRes] = await Promise.all([
    apiClient.get('/orders/summary'),
    apiClient.get('/orders'),
  ])
  summary.value = summaryRes.data
  allOrders.value = orderRes.data.map((order: OrderWithGroup) => ({
    ...order,
    groupName: order.groupName || '',
    joinLink: order.joinLink || '',
  }))
}

async function bindGroup(order: OrderWithGroup) {
  if (!order.groupName?.trim()) return
  await apiClient.patch(`/orders/${order.id}/group`, {
    groupName: order.groupName.trim(),
    joinLink: order.joinLink,
  })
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
  gap: 12px;
  margin-bottom: 20px;
}

.panel-head h2 {
  font-size: 18px;
  color: #172033;
  margin: 0;
}

.panel-desc {
  font-size: 13px;
  color: #94a3b8;
}

.refresh-button {
  margin-left: auto;
  padding: 6px 16px;
  border-radius: 6px;
  border: 1px solid #dbe3ef;
  background: #fff;
  color: #2f6bff;
  font-size: 13px;
  cursor: pointer;
}

.group-list,
.bound-list {
  display: grid;
  gap: 12px;
}

.group-row,
.bound-row {
  padding: 20px;
  border-radius: 8px;
  background: #f8fafc;
}

.group-info strong,
.bound-row strong {
  display: block;
  color: #172033;
  font-size: 15px;
  margin-bottom: 4px;
}

.group-info span,
.bound-row span {
  font-size: 13px;
  color: #64748b;
}

.group-form {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  margin-top: 12px;
  flex-wrap: wrap;
}

.group-form label {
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
  width: 200px;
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

.group-links {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 8px;
  font-size: 13px;
  color: #64748b;
}

.link {
  color: #2f6bff;
  text-decoration: none;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-size: 14px;
}
</style>
