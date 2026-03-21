import { EXTERNAL_API } from "~/shared/utils/constants";

export default defineEventHandler(async (event) => {
    const body = await readBody<{ pin: string }>(event)
    const authHeader = getHeader(event, 'Authorization')

    if (!body.pin) {
        return {
            error: true,
            message: 'PIN is required'
        }
    }

    try {
        const response = await $fetch<{ error: boolean; message: string }>(
            `${EXTERNAL_API}/set-transaction-pin`,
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
        throw createError({ statusCode: 400, statusMessage: 'Failed to set PIN' })
    }
})