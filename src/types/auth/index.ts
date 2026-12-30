// 인증 (Auth)
export interface KakaoLoginRequest {
    code: string;
    redirectUri?: string;
}

export interface TokenResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    accessTokenExpiresIn: number;
    refreshTokenExpiresIn: number;
    registrationRequired: boolean;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface DomainVerificationResponse {
    domain: string;
    allowed: boolean;
}
