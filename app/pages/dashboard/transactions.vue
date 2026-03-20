<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
    <UCard>
      <div v-if="loading" class="space-y-4">
        <USkeleton v-for="i in 10" :key="i" class="h-16 w-full" />
      </div>
      <div v-else-if="transactions.length === 0" class="py-12 text-center">
        <UIcon name="i-lucide-inbox" class="mx-auto size-12 text-gray-400" />
        <p class="mt-2 text-gray-500 dark:text-gray-400">No transactions yet</p>
        <UButton to="/dashboard/transfer" class="mt-4" color="primary" variant="soft">
          Make your first transfer
        </UButton>
      </div>
      <ul v-else class="divide-y divide-gray-200 dark:divide-gray-700">
        <li v-for="tx in transactions" :key="tx.id"
          class="flex items-center justify-between py-4 first:pt-0 last:pb-0">
          <div class="flex items-center gap-4">
            <div :class="[
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
              tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
            ]">
              <UIcon :name="tx.type === 'credit' ? 'i-lucide-arrow-down-left' : 'i-lucide-arrow-up-right'"
                class="size-5" />
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">
                {{ tx.type === 'credit' ? 'Received from' : 'Sent to' }} ••••{{ tx.toAccount.slice(-4) }}
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ formatDate(tx.date) }}
              </p>
            </div>
          </div>
          <span :class="[
            'font-semibold',
            tx.type === 'credit'
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-gray-900 dark:text-white',
          ]">
            {{ tx.type === 'credit' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
          </span>
        </li>
      </ul>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const activeSessionStore = useActiveSessionStore()
const { getTransactions } = useApi()

const transactions = ref<Transaction[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const fetchTransactions = async (token: string) => {
  try {
    transactions.value = await getTransactions(token)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to fetch transactions'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const token = activeSessionStore.activeUser?.accessToken
  if (token) {
    fetchTransactions(token)
  }
})

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2,}).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric'})
}
</script>