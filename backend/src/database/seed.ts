import { db } from './connection.js';

const skills = [
  '소프트웨어 개발',
  '웹 개발',
  '앱 개발',
  'UI/UX 디자인',
  '마케팅',
  '브랜딩',
  '데이터 분석',
  '제조 및 생산',
  '물류 및 유통',
  '영업',
  '연구개발',
  '콘텐츠 제작',
  '영상 제작',
  '사업 기획',
  '제품 디자인',
  '재무 및 회계',
  '해외 진출',
  '고객 관리',
  '클라우드 및 인프라',
  '정보 보안',
];

export function seedDatabase(): void {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO skills (name)
    VALUES (?)
  `);

  const insertSkills = db.transaction(() => {
    for (const skill of skills) {
      insert.run(skill);
    }
  });

  insertSkills();

  console.log('초기 역량 데이터 등록 완료');
}