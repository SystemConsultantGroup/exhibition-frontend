export const getMediaUrl = (mediaId?: string | null) => {
    if (!mediaId) return undefined;
    return `${process.env.NEXT_PUBLIC_API_BASE_URL}/media/${mediaId}`;
};
