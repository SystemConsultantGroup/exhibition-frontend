import Link from 'next/link';
import { EXHIBITION_CONFIG } from '@/config/exhibitions';
import styles from './page.module.css';

export default function Home() {
  const exhibitions = Object.entries(EXHIBITION_CONFIG);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>전시회 목록</h1>
      <p className={styles.subtitle}>관람하실 전시회를 선택해주세요.</p>
      
      <ul className={styles.list}>
        {exhibitions.map(([id, config]) => (
          <li key={id}>
            <Link href={`/${id}`} className={styles.link}>
              <span className={styles.exhibitionTitle}>{config.title}</span>
              <span className={styles.arrow}>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}