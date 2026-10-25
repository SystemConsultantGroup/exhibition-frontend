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
    showAwards?: boolean | null;
    defaultToLatestEventPeriod?: boolean | null;
}
