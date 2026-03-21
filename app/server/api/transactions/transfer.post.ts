import { EXTERNAL_API } from '~/shared/utils/constants'
import type { TransferPayload, TransferResponse } from '~/shared/types/transactions'

export default defineEventHandler(async (event) => {
    const body = await readBody<TransferPayload>(event)
    const authHeader = getHeader(event, 'Authorization')

    if (!body.amount || !body.toAccount || !body.pin) {
        return {
            error: true,
            message: 'All fields are required'
        }
    }

    try {
        const response = await $fetch<TransferResponse | { error: boolean; message: string }>(
            `${EXTERNAL_API}/transfer`,
            {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json', Authorization: authHeader || '' },
            }
        )

        if ('error' in response && response.error) {
            throw createError({ statusCode: 400, statusMessage: response.message })
        }

        return response
    } catch (err: unknown) {
        if (err && typeof err === 'object' && 'statusCode' in err) throw err
        throw createError({ statusCode: 400, statusMessage: 'Transfer failed' })
    }
})