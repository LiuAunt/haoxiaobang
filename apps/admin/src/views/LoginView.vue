<template>
  <main class="login-page">
    <form class="login-card" @submit.prevent="handleLogin">
      <div class="brand">
        <span class="brand-mark">号</span>
        <div>
          <strong>号小帮</strong>
          <small>客服工作台</small>
        </div>
      </div>

      <h2>登录</h2>

      <label class="field">
        <span>手机号</span>
        <input v-model="phone" type="tel" placeholder="输入手机号" autocomplete="tel" />
      </label>

      <label class="field">
        <span>密码</span>
        <input v-model="password" type="password" placeholder="输入密码" autocomplete="current-password" />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="primary-button" type="submit" :disabled="loading">
        {{ loading ? '登录中...' : '登录' }}
      </button>

      <p class="tip">测试账号：13800000001 / admin123</p>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const phone = ref('13800000001')
const password = ref('admin123')
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(phone.value, password.value)
    router.replace('/')
  } catch {
    error.value = '登录失败，请检查手机号或密码'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f0f2f5;
}

.login-card {
  width: 380px;
  padding: 44px 36px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 32px rgba(0, 0, 0, 0.08);
  display: grid;
  gap: 22px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
}

.brand-mark {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #2f6bff;
  color: #fff;
  font-size: 24px;
  font-weight: 800;
  display: grid;
  place-items: center;
}

.brand strong {
  display: block;
  font-size: 20px;
  color: #172033;
}

.brand small {
  color: #64748b;
  font-size: 13px;
}

h2 {
  text-align: center;
  color: #172033;
  font-size: 22px;
  margin: 0;
}

.field {
  display: grid;
  gap: 6px;
}

.field span {
  font-size: 14px;
  color: #64748b;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 14px;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  font-size: 15px;
  color: #172033;
  background: #f8fafc;
}

.primary-button {
  padding: 12px;
  border-radius: 8px;
  border: none;
  background: #2f6bff;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #e03131;
  font-size: 14px;
  text-align: center;
  margin: 0;
}

.tip {
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  margin: 0;
}
</style>
