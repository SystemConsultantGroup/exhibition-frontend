// 새로운 전시회를 열 때마다 여기에 설정을 추가하면 됩니다.
export const EXHIBITION_CONFIG: Record<string, { title: string; navItems: string[]; introVideoId?: string }> = {
  '2024-grad': {
    title: '2024 졸업전시회',
    navItems: ['Design', 'Art', 'Tech'],
    introVideoId: 'dQw4w9WgXcQ', // 메인 좌측 하단 축전 영상 ID
  },
  '2025-spring': {
    title: '2025 봄 기획전',
    navItems: ['Painting', 'Sculpture'],
    // introVideoId 없음 -> 위젯 미노출
  }
};