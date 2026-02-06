import { API_CONFIG } from '@/config/api';
import { Project } from '@/types';

// Mock Data Generator (백엔드 API가 준비되지 않았을 때 사용)
const generateMockProjects = (count: number): Project[] => 
  Array.from({ length: count }).map((_, i) => ({
    id: (i + 1).toString(),
    title: `작품 제목 ${i + 1}`,
    thumbnail: 'https://via.placeholder.com/400x300',
    student: `김학생 ${i + 1}`,
    professor: `이교수 ${i + 1}`,
    description: `이 작품은 ${i + 1}번째 프로젝트입니다. 사용자의 경험을 극대화하기 위한 다양한 시도가 포함되어 있습니다.`,
    youtubeId: 'dQw4w9WgXcQ'
  }));

/**
 * 전시회 ID에 해당하는 프로젝트 목록을 가져옵니다.
 */
export async function getProjects(exhibitionId: string): Promise<Project[]> {
  // 실제 API 연동 예시:
  // const res = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROJECTS}?exhibitionId=${exhibitionId}`);
  // if (!res.ok) throw new Error('Failed to fetch projects');
  // return res.json();

  // 현재는 Mock 데이터 반환
  return new Promise((resolve) => {
    // 네트워크 지연 시뮬레이션
    setTimeout(() => resolve(generateMockProjects(12)), 50);
  });
}

/**
 * 특정 프로젝트의 상세 정보를 가져옵니다.
 */
export async function getProjectById(exhibitionId: string, projectId: string): Promise<Project | null> {
  const projects = await getProjects(exhibitionId);
  return projects.find((p) => p.id === projectId) || null;
}