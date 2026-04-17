// 공통 페이지네이션 응답
export interface PaginationResponse<T> {
    items: T[];
    page: number;
    pageSize: number;
    total: number;
}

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

export type UserType = "VISITOR" | "STUDENT" | "STAFF" | "PROFESSOR";

export interface UserRegistration {
    userType: UserType;
    name: string;
    email: string;
    department: string;
    phoneNumber: string;
    studentNumber?: string;
}

// 사용자 (User)
export interface User {
    role: UserType;
    name: string;
    email: string;
    department?: string;
    phoneNumber?: string;
    studentNumber?: string;
    registrationCompleted: boolean;
}

// 전시 (Exhibition)
export interface Exhibition {
    id: string;
    slug?: string;
    name: string;
    description?: string;
    logoMediaId?: string;
    bannerEnabled?: boolean;
    bannerMediaId?: string;
    popupEnabled?: boolean;
    popupImageMediaId?: string;
    popupUrl?: string;
    introTitle?: string;
    introDescription?: string;
    introVideoMediaId?: string;
}

// 카테고리 (Category)
export interface Category {
    id: string;
    exhibitionId: string;
    slug: string;
    name: string;
}

// 항목 (Item) - 기존 Project에 해당
export interface Item {
    id: string;
    exhibitionId: string;
    categoryId: string;
    classificationId?: string;
    eventPeriodId?: string;
    title: string;
    description?: string;
    participantNames: string; // 쉼표로 구분된 참여자 명단
    participantEmails: string; // 쉼표로 구분된 발표자 이메일 명단
    advisorNames?: string; // 쉼표로 구분된 지도교수 명단
    thumbnailMediaId?: string;
    posterMediaId?: string;
    presentationVideoMediaId?: string;
    awarded?: boolean;
    likes: number;
    isLike: boolean;
}

// 미디어 (Media)
export interface Media {
    id: string;
    fileName: string;
}

// 게시판 (Board) - 기존 Notice에 해당
export interface Board {
    id: string;
    exhibitionId: string;
    title: string;
    content?: string;
    attachmentMediaIds?: string[];
    attachmentMedias?: Media[];
    authorUserId?: string;
    createdAt: string;
    updatedAt: string;
}

// 분류 (Classification)
export interface Classification {
    id: string;
    exhibitionId: string;
    name: string;
}

// 이벤트 기간 (Event Period)
export interface EventPeriod {
    id: string;
    exhibitionId: string;
    name: string;
    startTime: string;
    endTime: string;
}
