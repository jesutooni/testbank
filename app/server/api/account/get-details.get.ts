import { EXTERNAL_API } from "~/shared/utils/constants"

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const response = await $fetch<{ accountNumber: string; balance: number }>(
    `${EXTERNAL_API}/get-account-details`,
    {
      headers: { Authorization: authHeader },
    }
  )

  return response
})
