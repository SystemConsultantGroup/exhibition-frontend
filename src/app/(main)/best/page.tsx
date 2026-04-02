import ListPageSection from "@/components/common/ListPageSection";

export default function BestPage() {
    return (
        <ListPageSection title="우수작" controls={false}>
            <p
                style={{
                    marginTop: "40px",
                    color: "var(--text-secondary-color)",
                }}
            >
                우수작 선정 결과를 준비 중입니다.
            </p>
        </ListPageSection>
    );
}
