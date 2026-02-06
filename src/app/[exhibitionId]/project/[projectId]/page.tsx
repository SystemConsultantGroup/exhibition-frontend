import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from './project.module.css';
import { getProjectById } from '@/lib/projects';

interface Props {
  params: Promise<{ exhibitionId: string; projectId: string }>;
}

export default async function ProjectDetail({ params }: Props) {
  const { exhibitionId, projectId } = await params;

  const project = await getProjectById(exhibitionId, projectId);

  if (!project) return notFound();

  return (
    <div className={styles.detailContainer}>
      <nav className={styles.topNav}>
        <Link href={`/${exhibitionId}`} className={styles.backLink}>← Back to Gallery</Link>
      </nav>

      <div className={styles.contentWrapper}>
        {/* 1. 발표 동영상 영역 */}
        <div className={styles.videoSection}>
          <div className={styles.videoWrapper}>
            <iframe
              src={`https://www.youtube.com/embed/${project.youtubeId}?modestbranding=1&rel=0`}
              title="Project Video"
              // 중요: picture-in-picture 속성을 제거하여 PiP 버튼 비활성화 유도
              // allowFullScreen은 유지
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; web-share"
              allowFullScreen
              className={styles.iframe}
            />
          </div>
        </div>

        {/* 2. 작품 정보 영역 */}
        <div className={styles.infoSection}>
          <h1 className={styles.title}>{project.title}</h1>
          
          <div className={styles.metaData}>
            <div className={styles.metaItem}>
              <span className={styles.label}>발표자</span>
              <span className={styles.value}>{project.student}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.label}>지도교수</span>
              <span className={styles.value}>{project.professor}</span>
            </div>
          </div>

          <p className={styles.description}>
            {project.description}
          </p>
        </div>
      </div>
    </div>
  );
}