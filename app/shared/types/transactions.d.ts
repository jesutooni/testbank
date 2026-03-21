export interface TransferPayload {
    amount: number
    toAccount: string
    pin: string
}

export interface TransferResponse {
    success: boolean
}

export interface Transaction {
  id: string,
  amount: number,
  toAccount: string,
  date: string,
  type: 'debit' | 'credit'
}
