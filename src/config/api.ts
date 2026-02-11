export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// 미디어 ID를 통해 전체 URL 생성
export const getMediaUrl = (mediaId?: string | null) => {
    if (!mediaId) return undefined;
    return `${API_BASE_URL}/media/${mediaId}`;
};
