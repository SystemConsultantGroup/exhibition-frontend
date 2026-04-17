import { Media } from "../media";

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
