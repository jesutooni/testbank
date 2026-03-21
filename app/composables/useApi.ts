import type { LoginResponse, LoginPayload, RefreshResponse } from '~/shared/types/auth'
import type { TransferPayload, TransferResponse, Transaction } from '~/shared/types/transactions'
import type { AccountDetails } from '~/shared/types/account'
import { EXTERNAL_API } from '~/shared/utils/constants'

const API_BASE = EXTERNAL_API

export function useApi() {
  const activeSessionStore = useActiveSessionStore()

  const isAccessTokenExpired = () => {
    const accessTokenExpiresAt = useSessionStorage().get('accessTokenExpiresAt')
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
        const refreshToken = useSessionStorage().get('refreshToken')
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
    let accessToken = useSessionStorage().get('accessToken')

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
        accessToken = useSessionStorage().get('accessToken')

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
