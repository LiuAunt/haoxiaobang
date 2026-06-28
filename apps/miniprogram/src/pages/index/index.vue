<template>
  <view class="page">
    <view class="header">
      <view>
        <text class="title">号小帮</text>
        <text class="subtitle">找号、发号、看订单</text>
      </view>
      <view class="header-right">
        <text class="user-nickname">{{ auth.profile?.nickname || '未登录' }}</text>
        <text class="logout-link" @click="handleLogout">退出</text>
      </view>
    </view>

    <view v-if="auth.profile?.role === 'Tenant' || auth.profile?.role === 'Admin'" class="section">
      <view class="section-head">
        <text class="section-title">发布账号</text>
      </view>

      <view class="form">
        <label class="field">
          <text>账号标题</text>
          <input v-model="form.title" placeholder="例如：暗区突围高价值仓库" />
        </label>
        <label class="field">
          <text>平台</text>
          <input v-model="form.platform" placeholder="例如：安卓" />
        </label>
        <label class="field">
          <text>登录方式</text>
          <input v-model="form.loginMethod" placeholder="例如：微信" />
        </label>
        <label class="field">
          <text>账号说明</text>
          <textarea v-model="form.description" placeholder="填写仓库价值、科恩币、保险、人脸等信息" />
        </label>

        <button class="primary-button" @click="submitListing">提交审核</button>
        <text class="tip">{{ submitMessage }}</text>
      </view>
    </view>

    <view class="section">
      <view class="section-head">
        <text class="section-title">可租账号</text>
        <text class="section-more" @click="loadListedAccounts">刷新</text>
      </view>

      <view v-if="listedAccounts.length" class="account-list">
        <view class="account-card" v-for="account in listedAccounts" :key="account.id">
          <view>
            <text class="account-title">{{ account.title }}</text>
            <text class="account-meta">{{ account.platform || '未填写平台' }} · {{ account.loginMethod || '未填写登录方式' }}</text>
            <text class="account-meta">{{ account.description || '暂无说明' }}</text>
          </view>
          <view class="account-side">
            <text class="account-price">租金 {{ account.rentPrice }}</text>
            <text class="account-meta">押金 {{ account.depositAmount }}</text>
            <button class="small-button" @click="createOrder(account)">下单</button>
          </view>
        </view>
      </view>

      <text v-else class="tip">暂无已上架账号</text>
      <text class="tip">{{ orderMessage }}</text>
    </view>

    <view class="section">
      <view class="section-head">
        <text class="section-title">我的订单</text>
        <text class="section-more" @click="loadMyOrders">刷新</text>
      </view>

      <view v-if="myOrders.length" class="account-list">
        <view
          class="account-card"
          v-for="order in myOrders"
          :key="order.id"
          @click="goDetail(order.id)"
        >
          <view>
            <text class="account-title">{{ order.orderNo }}</text>
            <text class="account-meta">{{ order.listingTitle }} · {{ orderStatusText[order.status] || order.status }}</text>
            <text class="account-meta" v-if="order.groupName">群名：{{ order.groupName }}</text>
          </view>
          <text class="account-price">租金 {{ order.rentAmount }}</text>
        </view>
      </view>

      <text v-else class="tip">暂无订单</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '../../api/client'
import { auth, logout } from '../../stores/auth'

type ListedAccount = {
  id: number
  title: string
  description: string | null
  platform: string | null
  loginMethod: string | null
  rentPrice: string
  depositAmount: string
}

type MyOrder = {
  id: number
  orderNo: string
  listingTitle: string
  status: string
  rentAmount: string
  groupName: string | null
  joinLink: string | null
}

const devGameId = 1

const form = reactive({
  title: '暗区突围测试账号',
  platform: '安卓',
  loginMethod: '微信',
  description: '仓库总价值：80m；科恩币：100m；人脸：本人可配合。',
})

const listedAccounts = ref<ListedAccount[]>([])
const myOrders = ref<MyOrder[]>([])
const submitMessage = ref('提交后可在后台账号审核中查看')
const orderMessage = ref('下单后可在后台订单处理中查看')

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
  frozen: '已冻结',
}

async function submitListing() {
  if (!auth.profile) return
  try {
    await api.post('/accounts/listings', {
      ownerId: auth.profile.id,
      gameId: devGameId,
      title: form.title,
      platform: form.platform,
      loginMethod: form.loginMethod,
      description: form.description,
    })
    submitMessage.value = '已提交，等待客服审核'
  } catch {
    submitMessage.value = '提交失败，请确认后端服务已启动'
  }
}

async function loadListedAccounts() {
  try {
    const data = await api.get<ListedAccount[]>('/accounts/listings?status=listed')
    listedAccounts.value = data
  } catch {
    orderMessage.value = '账号列表加载失败'
  }
}

async function loadMyOrders() {
  if (!auth.profile) return
  try {
    const data = await api.get<MyOrder[]>(`/orders?tenantId=${auth.profile.id}`)
    myOrders.value = data
  } catch {
    // ignore
  }
}

async function createOrder(account: ListedAccount) {
  if (!auth.profile) return
  try {
    await api.post('/orders', {
      listingId: account.id,
      tenantId: auth.profile.id,
    })
    orderMessage.value = '已下单，等待客服建群'
    loadMyOrders()
  } catch {
    orderMessage.value = '下单失败，请确认账号已上架'
  }
}

function goDetail(orderId: number) {
  uni.navigateTo({ url: `/pages/order-detail/order-detail?id=${orderId}` })
}

function handleLogout() {
  logout()
  uni.reLaunch({ url: '/pages/login/login' })
}

onMounted(() => {
  if (!auth.token) {
    uni.reLaunch({ url: '/pages/login/login' })
    return
  }
  loadListedAccounts()
  loadMyOrders()
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 36rpx 28rpx;
  box-sizing: border-box;
  background: #f5f7fb;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 28rpx;
}

.header-right {
  text-align: right;
}

.user-nickname {
  display: block;
  font-size: 26rpx;
  color: #172033;
  font-weight: 500;
}

.logout-link {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #94a3b8;
}

.title,
.subtitle,
.section-title,
.section-more,
.account-title,
.account-meta,
.account-price,
.tip,
.field text {
  display: block;
}

.title {
  font-size: 46rpx;
  font-weight: 800;
  color: #172033;
}

.subtitle {
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #64748b;
}

.section {
  padding: 28rpx;
  margin-top: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 24rpx rgba(25, 40, 80, 0.06);
}

.section-head,
.account-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #172033;
}

.section-more {
  font-size: 24rpx;
  color: #2f6bff;
}

.form,
.account-list {
  display: grid;
  gap: 20rpx;
  margin-top: 24rpx;
}

.field {
  display: grid;
  gap: 10rpx;
}

.field text {
  font-size: 24rpx;
  color: #64748b;
}

input,
textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1rpx solid #dbe3ef;
  border-radius: 12rpx;
  padding: 18rpx;
  color: #172033;
  background: #f8fafc;
  font-size: 26rpx;
}

textarea {
  min-height: 160rpx;
}

.primary-button,
.small-button {
  border-radius: 12rpx;
  color: #fff;
  background: #2f6bff;
}

.account-card {
  padding: 22rpx;
  border-radius: 12rpx;
  background: #f8fafc;
}

.account-title {
  font-size: 28rpx;
  color: #172033;
}

.account-meta,
.tip {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #64748b;
}

.account-price {
  color: #2f6bff;
  font-size: 26rpx;
  font-weight: 700;
}

.account-side {
  flex: 0 0 180rpx;
  text-align: right;
}

.small-button {
  margin-top: 12rpx;
  font-size: 24rpx;
}
</style>
