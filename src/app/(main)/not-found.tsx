import NotFoundPage from "@/components/common/NotFoundPage";
import { getExhibition, getExhibitions } from "@/lib/api";

export default async function NotFound() {
    let exhibitionSlug: string | undefined;

    try {
        const { items } = await getExhibitions();
        const exhibitionSummary = items[0];

        if (exhibitionSummary) {
            const exhibitionDetail = await getExhibition(exhibitionSummary.id);
            exhibitionSlug = exhibitionDetail.slug;
        }
    } catch {
        exhibitionSlug = undefined;
    }

    return <NotFoundPage exhibitionSlug={exhibitionSlug} />;
}
