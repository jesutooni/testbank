<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Transfer</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Beneficiaries List -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Beneficiaries</h2>
          </div>
        </template>

        <div class="space-y-4">
          <div v-for="beneficiary in beneficiaries" :key="beneficiary.id"
            class="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
            @click="selectBeneficiary(beneficiary)">
            <UAvatar :alt="beneficiary.name" size="md" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
                {{ beneficiary.name }}
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400 truncate">
                {{ beneficiary.bank }} - {{ beneficiary.accountNumber }}
              </p>
            </div>
          </div>

          <div v-if="beneficiaries.length === 0" class="text-center text-sm text-gray-500 py-4">
            No beneficiaries found.
          </div>
        </div>
      </UCard>

      <!-- Transfer Form -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Send Money</h2>
          </div>
        </template>

        <UForm :schema="transferSchema" :state="transferState" @submit="onPreSubmitTransfer" class="space-y-6">
          <UFormField label="Amount" name="amount" required>
            <UInput v-model="transferState.amount" type="number" placeholder="0.00" size="lg"
              icon="i-lucide-badge-dollar-sign" class="w-full" />
          </UFormField>

          <UFormField label="Account Number" name="accountNumber" required>
            <UInput v-model="transferState.accountNumber" type="text" placeholder="Enter account number" size="lg"
              icon="i-lucide-hash" class="w-full" />
          </UFormField>

          <UFormField label="Bank" name="bank" required>
            <USelect v-model="transferState.bank" :items="banks" placeholder="Select a bank" size="lg"
              icon="i-lucide-building-2" class="w-full" />
          </UFormField>

          <UFormField label="Narration" name="narration">
            <UInput v-model="transferState.narration" type="text" placeholder="What is this for?" size="lg"
              icon="i-lucide-message-square" class="w-full" />
          </UFormField>

          <UButton type="submit" size="lg" block label="Send Money" icon="i-lucide-send" class="font-semibold mt-4" />
        </UForm>
      </UCard>
    </div>

    <!-- Set PIN Modal -->
    <UModal v-model:open="isPinModalOpen" :dismissible="false">
      <template #content>
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Security Requirement</h3>
            </div>
          </template>

          <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
            You need to set a transaction PIN before you can perform any transfers. Please enter a 4-digit PIN below.
          </p>

          <UForm :schema="pinSchema" :state="pinState" @submit="onSubmitPin" class="space-y-6">
            <UFormField label="Transaction PIN" name="pin" required>
              <UInput v-model="pinState.pin" type="password" placeholder="Enter 4-digit PIN" size="lg"
                icon="i-lucide-lock" class="w-full" />
            </UFormField>

            <UButton type="submit" size="lg" block label="Set PIN" class="font-semibold" />
          </UForm>
        </UCard>
      </template>
    </UModal>

    <!-- Confirm Transfer PIN Modal -->
    <UModal v-model:open="isConfirmPinModalOpen">
      <template #content>
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Confirm Transfer</h3>
            </div>
          </template>

          <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Please enter your 4-digit PIN to confirm the transfer.
          </p>

          <UForm :schema="pinSchema" :state="confirmPinState" @submit="initiateTransfer" class="space-y-6">
            <UFormField label="Transaction PIN" name="pin" required>
              <UInput v-model="confirmPinState.pin" type="password" placeholder="Enter 4-digit PIN" size="lg"
                icon="i-lucide-lock" class="w-full" />
            </UFormField>

            <UButton type="submit" size="lg" block label="Confirm Transfer" class="font-semibold"
              :loading="isTransferring" />
          </UForm>
        </UCard>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useActiveSessionStore } from '~/stores/activeSession'

const { setTransactionPin, fundTransfer } = useApi()
const toast = useToast()

const sessionStore = useActiveSessionStore()
const activeUser = computed(() => sessionStore.activeUser)

// --- MODAL STATE ---
const isPinModalOpen = ref(false)

onMounted(() => {
  // If the user has loaded and definitely does not have a PIN setup
  if (activeUser.value && !activeUser.value.hasPin) {
    isPinModalOpen.value = true
  }
})

// --- MOCK DATA ---
interface Beneficiary {
  id: number
  name: string
  accountNumber: string
  bank: string
}

const banks = [
  'Access Bank',
  'First Bank',
  'Guarantee Trust Bank',
  'Polaris Bank',
  'Union Bank',
  'Zenith Bank'
]

const beneficiaries: Beneficiary[] = [
  { id: 2, name: 'Ose Jonathan', accountNumber: '9876543210', bank: 'Zenith Bank' },
  { id: 3, name: 'Damilare Joshua', accountNumber: '1122334455', bank: 'First Bank' },
  { id: 4, name: 'Emmanuel Olusegun', accountNumber: '2233445566', bank: 'Access Bank' },
  { id: 5, name: 'Tobi Gabriels', accountNumber: '3344556677', bank: 'Polaris Bank' },
  { id: 6, name: 'Chidinma Peter', accountNumber: '4455667788', bank: 'Union Bank' },
  
]

// --- PIN SCHEMA ---
const pinSchema = z.object({
  pin: z.string().min(4, 'PIN is required').max(4, 'PIN must be exactly 4 digits'),
})
type PinSchema = z.output<typeof pinSchema>

// --- SET PIN FORM ---
const pinState = reactive({
  pin: '',
})

const onSubmitPin = async (event: FormSubmitEvent<PinSchema>) => {
  try {
    await setTransactionPin({ pin: event.data.pin })
    toast.add({ title: 'PIN set successfully', description: 'You can now perform transfers.', color: 'success' })
    isPinModalOpen.value = false
    if (activeUser.value) {
      sessionStore.setUser({ ...activeUser.value, hasPin: true })
    }
  } catch (error: any) {
    toast.add({ title: 'Failed to set PIN', description: error.data.data.message || 'An error occurred while setting your PIN.', color: 'error' })
  }
}

// --- TRANSFER FORM ---
const transferSchema = z.object({
  amount: z.number({ invalid_type_error: 'Amount is required' }).min(1, 'Amount must be greater than 0'),
  accountNumber: z.string().min(10, 'Account number is required'),
  bank: z.string().min(2, 'Bank name is required'),
  narration: z.string().optional(),
})
type TransferSchema = z.output<typeof transferSchema>

const transferState = reactive({
  amount: undefined as number | undefined,
  accountNumber: '',
  bank: '',
  narration: '',
})

const selectBeneficiary = (beneficiary: Beneficiary) => {
  transferState.accountNumber = beneficiary.accountNumber
  transferState.bank = beneficiary.bank
  transferState.narration = ''
}

const isConfirmPinModalOpen = ref(false)
const confirmPinState = reactive({ pin: '' })
const pendingTransferData = ref<TransferSchema | null>(null)
const isTransferring = ref(false)

const onPreSubmitTransfer = (event: FormSubmitEvent<TransferSchema>) => {
  pendingTransferData.value = event.data
  confirmPinState.pin = ''
  isConfirmPinModalOpen.value = true
}

const initiateTransfer = async (event: FormSubmitEvent<PinSchema>) => {
  if (!pendingTransferData.value) return

  isTransferring.value = true

  try {
    await fundTransfer({
      amount: pendingTransferData.value.amount,
      toAccount: pendingTransferData.value.accountNumber,
      pin: event.data.pin
    })

    toast.add({ title: 'Transfer successful', description: 'You have successfully transferred money.', color: 'success' })

    isConfirmPinModalOpen.value = false
    transferState.amount = undefined
    transferState.accountNumber = ''
    transferState.bank = ''
    transferState.narration = ''
    pendingTransferData.value = null
  } catch (error: any) {
    toast.add({ title: 'Transfer failed', description: error.data.data.message || 'An error occurred while transferring money.', color: 'error' })
  } finally {
    isTransferring.value = false
  }
}
</script>
