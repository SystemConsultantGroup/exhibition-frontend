// API 엔드포인트 관리
export const API_CONFIG = {
  // 환경 변수 또는 기본값 사용
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'https://api.example.com',
  ENDPOINTS: {
    PROJECTS: '/projects',
    NOTICES: '/notices',
    GUESTBOOK: '/guestbook',
  },
};