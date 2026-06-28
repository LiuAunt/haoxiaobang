import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiClient } from '../api/client'

type StaffProfile = {
  id: number
  phone: string
  nickname: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'))
  const profile = ref<StaffProfile | null>(null)

  function setToken(value: string) {
    token.value = value
    localStorage.setItem('token', value)
  }

  function clearAuth() {
    token.value = null
    profile.value = null
    localStorage.removeItem('token')
  }

  async function login(phone: string, password: string) {
    const response = await apiClient.post<{ accessToken: string }>('/auth/login', {
      phone,
      password,
    })
    setToken(response.data.accessToken)
    await loadProfile()
  }

  async function loadProfile() {
    if (!token.value) return
    try {
      const response = await apiClient.get<StaffProfile>('/auth/profile')
      profile.value = response.data
    } catch {
      clearAuth()
    }
  }

  function logout() {
    clearAuth()
  }

  return { token, profile, login, loadProfile, logout, clearAuth }
})
