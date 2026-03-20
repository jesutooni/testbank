export default class User {
  id: string
  firstName: string
  lastName: string
  accessToken: string
  accessTokenExpiresAt: number
  refreshToken: string
  refreshTokenExpiresAt: number
  hasPin: boolean

  constructor(initData?: Partial<User>) {
    this.id = initData && initData.id || ""
    this.firstName = initData && initData.firstName || ""
    this.lastName = initData && initData.lastName || ""
    this.accessToken = initData && initData.accessToken || ""
    this.accessTokenExpiresAt = initData && initData.accessTokenExpiresAt || 0
    this.refreshToken = initData && initData.refreshToken || ""
    this.refreshTokenExpiresAt = initData && initData.refreshTokenExpiresAt || 0
    this.hasPin = initData && initData.hasPin || false
  }
}
