import { getItem } from "@/lib/api";
import { getMediaUrl } from "@/config/api";
import { notFound } from "next/navigation";
import Image from "next/image";
import styles from "@/styles/Detail.module.css";

export default async function DetailPage({
    params,
}: {
    params: Promise<{ exhibition: string; category: string; id: string }>;
}) {
    const { id } = await params;
    let item;
    try {
        item = await getItem(id);
    } catch {
        return notFound();
    }

    return (
        <div className={`container ${styles.detailContainer}`}>
            <header className={styles.header}>
                <h1 className={styles.title}>{item.title}</h1>
                <div className={styles.meta}>
                    <span>{item.participantNames.replace(",", "")}</span>
                    {item.advisorNames && (
                        <>
                            <span className={styles.separator}>|</span>
                            <span>지도교수: {item.advisorNames}</span>
                        </>
                    )}
                </div>
            </header>

            <div className={styles.contentWrapper}>
                {/* 영상 및 설명 */}
                <div className={styles.leftColumn}>
                    {item.presentationVideoMediaId && (
                        <div className={styles.videoSection}>
                            <h3 className={styles.sectionTitle}>발표 영상</h3>
                            <video controls className={styles.videoPlayer}>
                                <source
                                    src={getMediaUrl(
                                        item.presentationVideoMediaId,
                                    )}
                                />
                                브라우저가 video 태그를 지원하지 않습니다.
                            </video>
                        </div>
                    )}

                    <section>
                        <h3 className={styles.sectionTitle}>설명</h3>
                        <div className={styles.description}>
                            {item.description || "설명이 없습니다."}
                        </div>
                    </section>
                </div>

                {/* 포스터 영역 */}
                {/* TODO: 포스터 placeholder, 확대 기능 */}
                <div className={styles.rightColumn}>
                    <h3 className={styles.sectionTitle}>포스터</h3>
                    <div className={styles.posterWrapper}>
                        {item.posterMediaId ? (
                            <Image
                                src={getMediaUrl(item.posterMediaId) || ""}
                                alt="Poster"
                                className={styles.posterImage}
                                fill
                                sizes="100%"
                                loading="lazy"
                            />
                        ) : (
                            <div className={styles.noPoster}>
                                포스터가 없습니다
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
