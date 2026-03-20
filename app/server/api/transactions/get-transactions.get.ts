import { EXTERNAL_API } from '~/shared/utils/constants'

export default defineEventHandler(async (event) => {
    const authHeader = getHeader(event, 'Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Unauthorized',
        })
    }

    const response = await $fetch<{ id: string, type: string, date: string, toAccount: string, amount: number }[]>(`${EXTERNAL_API}/get-transactions`, {
        headers: { Authorization: authHeader },
    })
    return response
})