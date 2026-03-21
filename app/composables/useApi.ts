import type { LoginResponse, RefreshResponse } from '~/shared/types/auth'
import type { TransferPayload, TransferResponse } from '~/shared/types/transactions'

const API_BASE = 'https://testbank-one.vercel.app/api'

export interface LoginPayload {
  username: string
  password: string
}

export interface AccountDetails {
  accountNumber: string
  balance: number
}

export interface Transaction {
  id: string,
  amount: number,
  toAccount: string,
  date: string,
  type: 'debit' | 'credit'
}

export function useApi() {
  const activeSessionStore = useActiveSessionStore()

  const accessTokenExpiresAt = useSessionStorage().get('accessTokenExpiresAt')
  const refreshToken = useSessionStorage().get('refreshToken')


  const isAccessTokenExpired = () => {
    if (accessTokenExpiresAt) {
      return Number(accessTokenExpiresAt) - 30000 < Date.now()
    }
    return true
  }

  let refreshPromise: Promise<void> | null = null

  const refreshAccessToken = async () => {
    if (refreshPromise) {
      return refreshPromise
    }

    refreshPromise = (async () => {
      try {
        const res = await $fetch<RefreshResponse>('/api/auth/refresh', {
          method: 'POST',
          body: { refreshToken }
        })

        useSessionStorage().set('accessToken', res.accessToken)
        useSessionStorage().set('accessTokenExpiresAt', res.accessTokenExpiresAt.toString())

      } catch (error) {
        activeSessionStore.logout()
        navigateTo('/login')
        return Promise.reject(error)
      } finally {
        refreshPromise = null
      }
    })()
    return refreshPromise
  }

  const apiFetch = async <T>(url: string, options?: any) => {
    if (isAccessTokenExpired()) {
      await refreshAccessToken()
    }
    const accessToken = useSessionStorage().get('accessToken')

    try {
      return await $fetch<T>(url, {
        ...options,
        headers: {
          ...(options?.headers || {}),
          Authorization: `Bearer ${accessToken}`
        }
      })
    } catch (err: any) {
      if (err?.response?.status === 401) {
        await refreshAccessToken()

        return await $fetch<T>(url, {
          ...options,
          headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${accessToken}`
          }
        })
      }
      throw err
    }
  }


  async function login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await $fetch<LoginResponse | { error: boolean; message: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: payload,
        headers: { 'Content-Type': 'application/json' },
      }
    )

    if ('error' in response && response.error) {
      throw new Error('Username or password incorrect')
    }

    return response as LoginResponse
  }

  async function getAccountDetails(): Promise<AccountDetails> {
    return apiFetch<AccountDetails>('/api/account/get-details')
  }

  async function getTransactions(): Promise<Transaction[]> {
    return apiFetch<Transaction[]>('/api/transactions/get-transactions')
  }

  async function setTransactionPin(payload: { pin: string }): Promise<{ error: boolean; message: string }> {
    return apiFetch<{ error: boolean; message: string }>('/api/security/set-transaction-pin', {
      method: 'POST',
      body: payload,
    })
  }

  async function fundTransfer(payload: TransferPayload): Promise<TransferResponse> {
    return apiFetch<TransferResponse>('/api/transactions/transfer', {
      method: 'POST',
      body: payload,
    })
  }

  return {
    login,
    getAccountDetails,
    getTransactions,
    setTransactionPin,
    fundTransfer,
    baseUrl: API_BASE,
  }
}
