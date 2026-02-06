import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EXHIBITION_CONFIG } from '@/config/exhibitions';
import { getProjects } from '@/lib/projects';
import styles from './page.module.css';


interface Props {
  params: Promise<{ exhibitionId: string }>;
}

export default async function ExhibitionMain({ params }: Props) {
  const { exhibitionId } = await params;
  const config = EXHIBITION_CONFIG[exhibitionId];

  if (!config) return notFound();

  const projects = await getProjects(exhibitionId);

  return (
    <div className={styles.container}>
      {/* 상단 고정 네비게이션 */}
      <nav className={styles.navbar}>
        <h1 className={styles.logo}>{config.title}</h1>
        <ul className={styles.navLinks}>
          {config.navItems.map((item) => (
            <li key={item} className={styles.navItem}>{item}</li>
          ))}
        </ul>
      </nav>

      {/* 메인 영역: 썸네일 그리드 */}
      <main className={styles.gridContainer}>
        {projects.map((project) => (
          <Link 
            key={project.id} 
            href={`/${exhibitionId}/project/${project.id}`}
            className={styles.card}
          >
            <div className={styles.thumbnailWrapper}>
              {/* Next/Image를 사용하면 더 좋지만, 외부 라이브러리 최소화 요청에 따라 img 태그 사용 */}
              <img src={project.thumbnail} alt={project.title} className={styles.thumbnailImage} />
              <div className={styles.overlay}>
                <span className={styles.projectTitle}>{project.title}</span>
              </div>
            </div>
          </Link>
        ))}
      </main>

      {/* 좌측 하단: 축전 영상 (설정이 있을 경우만) */}
      {config.introVideoId && (
        <div className={styles.introVideoWidget}>
          <h4 className={styles.widgetTitle}>축전 영상</h4>
          <iframe 
            src={`https://www.youtube.com/embed/${config.introVideoId}?controls=0`} 
            title="Intro Video"
            className={styles.widgetIframe}
            allowFullScreen
          />
        </div>
      )}

      {/* 우측 하단: 공지사항 */}
      <div className={styles.noticeWidget}>
        <h3 className={styles.widgetTitle}>NOTICE</h3>
        <ul className={styles.noticeList}>
          <li>전시회 오픈 안내</li>
          <li>도슨트 운영 시간</li>
        </ul>
      </div>
    </div>
  );
}