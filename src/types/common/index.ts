// 공통 페이지네이션 응답
export interface PaginationResponse<T> {
    items: T[];
    page: number;
    pageSize: number;
    total: number;
}
