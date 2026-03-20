export interface LoginResponse {
    accessToken: string
    accessTokenExpiresAt: number
    refreshToken: string
    refreshTokenExpiresAt: number
    hasPin: boolean
}

export interface RefreshResponse {
    accessToken: string
    accessTokenExpiresAt: number
}
