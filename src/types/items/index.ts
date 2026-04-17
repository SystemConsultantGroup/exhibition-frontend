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
