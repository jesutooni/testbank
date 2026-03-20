import { EXTERNAL_API } from '~/shared/utils/constants'
import type { RefreshResponse } from '~/shared/types/auth'

export default defineEventHandler(async (event) => {
    const body = await readBody<{ refreshToken: string }>(event)

    try {
        if (!body?.refreshToken) {
            throw createError({ statusCode: 400, statusMessage: 'Refresh token is required' })
        }
        const response = await $fetch<RefreshResponse | { error: boolean; message: string }>(`${EXTERNAL_API}/refresh-token`, {
            method: 'POST',
            body: body,
            headers: { 'Content-Type': 'application/json' },
        })
        if ('error' in response && response.error) {
            throw createError({ statusCode: 401, statusMessage: 'Refresh token is invalid or expired' })
        }
        return response
    } catch (err: unknown) {
        if (err && typeof err === 'object' && 'statusCode' in err) throw err
        throw createError({ statusCode: 401, statusMessage: 'Refresh token is invalid or expired' })
    }
})