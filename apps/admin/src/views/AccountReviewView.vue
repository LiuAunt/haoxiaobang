<template>
  <section>
    <section class="metric-row">
      <article class="metric-card"><span>待审核</span><strong>{{ summary.pendingReview }}</strong></article>
    </section>

    <article class="panel">
      <div class="panel-head">
        <h2>账号审核列表</h2>
        <button class="refresh-button" @click="load">刷新</button>
      </div>

      <div v-if="listings.length" class="review-list">
        <div class="review-row" v-for="listing in listings" :key="listing.id">
          <div class="review-main">
            <strong>{{ listing.title }}</strong>
            <span>{{ listing.platform || '未填写平台' }} · {{ listing.loginMethod || '未填写登录方式' }}</span>
            <p>{{ listing.description || '暂无账号说明' }}</p>
          </div>

          <div class="review-form">
            <label>租金<input v-model.number="listing.rentPrice" type="number" min="0" /></label>
            <label>押金<input v-model.number="listing.depositAmount" type="number" min="0" /></label>
            <label>备注<input v-model="listing.staffRemark" /></label>
            <button class="primary-button" @click="approve(listing)">上架</button>
            <button class="plain-button" @click="remove(listing)">退回</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">暂无待审核账号</div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { apiClient } from '../api/client'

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

const summary = ref({ pendingReview: 0 })
const listings = ref<AccountListing[]>([])

async function load() {
  const [summaryRes, listRes] = await Promise.all([
    apiClient.get('/accounts/summary'),
    apiClient.get('/accounts/listings', { params: { status: 'pending_review' } }),
  ])
  summary.value = summaryRes.data
  listings.value = listRes.data.map((item: AccountListing) => ({
    ...item,
    rentPrice: Number(item.rentPrice),
    depositAmount: Number(item.depositAmount),
  }))
}

async function review(listing: AccountListing, status: 'listed' | 'removed') {
  await apiClient.patch(`/accounts/listings/${listing.id}/review`, {
    status,
    rentPrice: Number(listing.rentPrice) || 0,
    depositAmount: Number(listing.depositAmount) || 0,
    staffRemark: listing.staffRemark,
  })
  await load()
}

function approve(listing: AccountListing) {
  return review(listing, 'listed')
}

function remove(listing: AccountListing) {
  return review(listing, 'removed')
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

.review-list {
  display: grid;
  gap: 12px;
}

.review-row {
  padding: 20px;
  border-radius: 8px;
  background: #f8fafc;
}

.review-main strong {
  display: block;
  color: #172033;
  font-size: 15px;
  margin-bottom: 4px;
}

.review-main span {
  display: block;
  font-size: 13px;
  color: #64748b;
}

.review-main p {
  font-size: 13px;
  color: #94a3b8;
  margin: 6px 0 0;
}

.review-form {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  margin-top: 16px;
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
  width: 100px;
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
</style>
