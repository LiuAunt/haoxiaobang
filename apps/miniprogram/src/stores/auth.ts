import { reactive } from 'vue'
import { api } from '../api/client'

type UserProfile = {
  id: number
  nickname: string
  role: string
}

type AuthState = {
  token: string
  profile: UserProfile | null
  loading: boolean
}

export const auth = reactive<AuthState>({
  token: uni.getStorageSync('token') || '',
  profile: null,
  loading: false,
})

export async function wechatLogin(): Promise<void> {
  auth.loading = true

  try {
    const code = await getWxCode()
    const data = await api.post<{ accessToken: string; isNewUser: boolean }>('/auth/wechat/login', { code })

    auth.token = data.accessToken
    uni.setStorageSync('token', data.accessToken)

    const profile = await api.get<UserProfile>('/auth/profile')
    auth.profile = profile
  } finally {
    auth.loading = false
  }
}

export async function loadProfile(): Promise<void> {
  if (!auth.token) return

  try {
    const profile = await api.get<UserProfile>('/auth/profile')
    auth.profile = profile
  } catch {
    logout()
  }
}

export function logout(): void {
  auth.token = ''
  auth.profile = null
  uni.removeStorageSync('token')
}

export function isLoggedIn(): boolean {
  return !!auth.token
}

function getWxCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) => {
        if (res.code) {
          resolve(res.code)
        } else {
          reject(new Error('获取微信登录凭证失败'))
        }
      },
      fail: reject,
    })
  })
}
