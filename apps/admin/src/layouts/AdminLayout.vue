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

      <nav class="nav-list">
        <router-link v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item" active-class="active">
          {{ item.label }}
        </router-link>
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

      <router-view />
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiClient } from '../api/client'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const apiOnline = ref(false)

const navItems = [
  { path: '/dashboard', label: '经营数据' },
  { path: '/accounts', label: '账号审核' },
  { path: '/orders', label: '订单处理' },
  { path: '/groups', label: '群聊绑定' },
]

async function checkHealth() {
  try {
    const response = await apiClient.get('/health')
    apiOnline.value = response.status === 200
  } catch {
    apiOnline.value = false
  }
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
  checkHealth()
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
  color: #94a3b8;
  font-size: 14px;
  text-decoration: none;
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
</style>
