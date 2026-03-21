export interface TransferPayload {
    amount: number
    toAccount: string
    pin: string
}

export interface TransferResponse {
    success: boolean
}