<template>
  <view class="page">
    <view class="header">
      <text class="title">号小帮</text>
      <text class="subtitle">找号、发号、看订单</text>
    </view>

    <view class="card">
      <text class="card-title">微信一键登录</text>
      <text class="card-desc">授权后即可浏览和发布账号</text>

      <button
        class="wechat-button"
        :loading="auth.loading"
        :disabled="auth.loading"
        @click="handleLogin"
      >
        {{ auth.loading ? '登录中...' : '微信登录' }}
      </button>

      <text v-if="error" class="error">{{ error }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { auth, isLoggedIn, wechatLogin } from '../../stores/auth'

const error = ref('')

async function handleLogin() {
  error.value = ''
  try {
    await wechatLogin()
    uni.reLaunch({ url: '/pages/index/index' })
  } catch (e: any) {
    error.value = e?.message || '登录失败，请确认后端服务已启动'
  }
}

onMounted(() => {
  if (isLoggedIn()) {
    uni.reLaunch({ url: '/pages/index/index' })
  }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  background: #f5f7fb;
}

.header {
  text-align: center;
  margin-bottom: 48rpx;
}

.title {
  display: block;
  font-size: 52rpx;
  font-weight: 800;
  color: #172033;
}

.subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 28rpx;
  color: #64748b;
}

.card {
  width: 100%;
  max-width: 600rpx;
  padding: 48rpx 36rpx;
  border-radius: 16rpx;
  background: #fff;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.06);
  text-align: center;
}

.card-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #172033;
}

.card-desc {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #94a3b8;
}

.wechat-button {
  margin-top: 40rpx;
  width: 100%;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #07c160;
  color: #fff;
  font-size: 30rpx;
  font-weight: 600;
  border: none;
}

.error {
  display: block;
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #e03131;
}
</style>
