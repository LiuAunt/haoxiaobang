type RequestOptions = {
  url: string
  method?: 'GET' | 'POST' | 'PATCH'
  data?: Record<string, any>
}

function getToken(): string {
  return uni.getStorageSync('token') || ''
}

export function request<T = any>(options: RequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    const token = getToken()

    uni.request({
      url: `http://localhost:3000${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success: (res) => {
        if (res.statusCode === 401) {
          uni.removeStorageSync('token')
          uni.reLaunch({ url: '/pages/login/login' })
          return
        }
        resolve(res.data as T)
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}

export const api = {
  get<T = any>(url: string) {
    return request<T>({ url, method: 'GET' })
  },
  post<T = any>(url: string, data?: Record<string, any>) {
    return request<T>({ url, method: 'POST', data })
  },
  patch<T = any>(url: string, data?: Record<string, any>) {
    return request<T>({ url, method: 'PATCH', data })
  },
}
