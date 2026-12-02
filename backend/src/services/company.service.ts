import { db } from '../database/connection.js';
import { AppError } from '../utils/app-error.js';
import { calculateMatch } from '../utils/matching.js';

import type {
  Company,
  CompanySkill,
  CompanyProfile,
  SkillType,
} from '../types/company.js';

import type {
  CreateCompanyInput,
  UpdateCompanyInput,
  CompanyQuery,
} from '../schemas/company.schema.js';

// 기업 역량 조회
function getCompanySkills(companyId: number): CompanySkill[] {
  return db.prepare(`
    SELECT s.id, s.name, cs.type
    FROM company_skills cs
    JOIN skills s ON cs.skill_id = s.id
    WHERE cs.company_id = ?
    ORDER BY s.id
  `).all(companyId) as CompanySkill[];
}

// DB 데이터를 API 응답 형식으로 변환
function toCompanyProfile(
  company: Company,
): CompanyProfile {
  const skills = getCompanySkills(company.id);

  return {
    id: company.id,
    name: company.name,
    industry: company.industry,
    description: company.description,
    collaborationField: company.collaboration_field,
    companySize: company.company_size,
    location: company.location,
    logoUrl: company.logo_url,
    websiteUrl: company.website_url,

    offeredSkills: skills
      .filter((skill) => skill.type === 'OFFERED')
      .map(({ id, name }) => ({ id, name })),

    requiredSkills: skills
      .filter((skill) => skill.type === 'REQUIRED')
      .map(({ id, name }) => ({ id, name })),

    createdAt: company.created_at,
    updatedAt: company.updated_at,
  };
}

// 존재하는 역량인지 확인
function validateSkillIds(skillIds: number[]): void {
  const findSkill = db.prepare(
    'SELECT id FROM skills WHERE id = ?',
  );

  for (const skillId of skillIds) {
    if (!findSkill.get(skillId)) {
      throw new AppError(
        `존재하지 않는 역량입니다: ${skillId}`,
        400,
      );
    }
  }
}

// 기업 역량 저장
function insertCompanySkills(
  companyId: number,
  skillIds: number[],
  type: SkillType,
): void {
  const insert = db.prepare(`
    INSERT INTO company_skills (
      company_id,
      skill_id,
      type
    )
    VALUES (?, ?, ?)
  `);

  for (const skillId of skillIds) {
    insert.run(companyId, skillId, type);
  }
}

// 사용자 소유 기업 조회
export function findCompanyByUserId(
  userId: number,
): Company | undefined {
  return db.prepare(`
    SELECT *
    FROM companies
    WHERE user_id = ?
  `).get(userId) as Company | undefined;
}

// 기업 프로필 필수 확인
export function requireCompany(userId: number): Company {
  const company = findCompanyByUserId(userId);

  if (!company) {
    throw new AppError(
      '기업 프로필을 먼저 등록해 주세요.',
      404,
    );
  }

  return company;
}

// 기업 프로필 등록
export function createCompany(
  userId: number,
  input: CreateCompanyInput,
) {
  const transaction = db.transaction(() => {
    if (findCompanyByUserId(userId)) {
      throw new AppError(
        '이미 등록된 기업 프로필이 있습니다.',
        409,
      );
    }

    validateSkillIds(input.offeredSkillIds);
    validateSkillIds(input.requiredSkillIds);

    const result = db.prepare(`
      INSERT INTO companies (
        user_id,
        name,
        industry,
        description,
        collaboration_field,
        company_size,
        location,
        logo_url,
        website_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      input.name,
      input.industry,
      input.description,
      input.collaborationField ?? null,
      input.companySize ?? null,
      input.location ?? null,
      input.logoUrl ?? null,
      input.websiteUrl ?? null,
    );

    const companyId = Number(result.lastInsertRowid);

    insertCompanySkills(
      companyId,
      input.offeredSkillIds,
      'OFFERED',
    );

    insertCompanySkills(
      companyId,
      input.requiredSkillIds,
      'REQUIRED',
    );

    return getCompanyById(companyId);
  });

  return transaction.immediate();
}

// 내 기업 프로필 조회
export function getMyCompany(userId: number) {
  return toCompanyProfile(requireCompany(userId));
}

// 기업 상세 조회
export function getCompanyById(companyId: number) {
  const company = db.prepare(`
    SELECT *
    FROM companies
    WHERE id = ?
  `).get(companyId) as Company | undefined;

  if (!company) {
    throw new AppError(
      '존재하지 않는 기업입니다.',
      404,
    );
  }

  return toCompanyProfile(company);
}

// 내 기업 프로필 수정
export function updateCompany(
  userId: number,
  input: UpdateCompanyInput,
) {
  const transaction = db.transaction(() => {
    const company = requireCompany(userId);

    if (input.offeredSkillIds !== undefined) {
      validateSkillIds(input.offeredSkillIds);
    }

    if (input.requiredSkillIds !== undefined) {
      validateSkillIds(input.requiredSkillIds);
    }

    db.prepare(`
      UPDATE companies
      SET
        name = ?,
        industry = ?,
        description = ?,
        collaboration_field = ?,
        company_size = ?,
        location = ?,
        logo_url = ?,
        website_url = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      input.name ?? company.name,
      input.industry ?? company.industry,
      input.description ?? company.description,

      input.collaborationField !== undefined
        ? input.collaborationField
        : company.collaboration_field,

      input.companySize !== undefined
        ? input.companySize
        : company.company_size,

      input.location !== undefined
        ? input.location
        : company.location,

      input.logoUrl !== undefined
        ? input.logoUrl
        : company.logo_url,

      input.websiteUrl !== undefined
        ? input.websiteUrl
        : company.website_url,

      company.id,
    );

    if (input.offeredSkillIds !== undefined) {
      db.prepare(`
        DELETE FROM company_skills
        WHERE company_id = ?
          AND type = 'OFFERED'
      `).run(company.id);

      insertCompanySkills(
        company.id,
        input.offeredSkillIds,
        'OFFERED',
      );
    }

    if (input.requiredSkillIds !== undefined) {
      db.prepare(`
        DELETE FROM company_skills
        WHERE company_id = ?
          AND type = 'REQUIRED'
      `).run(company.id);

      insertCompanySkills(
        company.id,
        input.requiredSkillIds,
        'REQUIRED',
      );
    }

    return getCompanyById(company.id);
  });

  return transaction.immediate();
}

// 기업 목록 조회 및 검색
export function getCompanies(
  userId: number,
  query: CompanyQuery,
) {
  const conditions: string[] = ['c.user_id != ?'];
  const params: Array<string | number> = [userId];

  if (query.keyword) {
    conditions.push(`
      (c.name LIKE ? OR c.description LIKE ?)
    `);

    const keyword = `%${query.keyword}%`;

    params.push(keyword, keyword);
  }

  if (query.industry) {
    conditions.push('c.industry = ?');
    params.push(query.industry);
  }

  if (query.skillId) {
    conditions.push(`
      EXISTS (
        SELECT 1
        FROM company_skills cs
        WHERE cs.company_id = c.id
          AND cs.skill_id = ?
          AND cs.type = 'OFFERED'
      )
    `);

    params.push(query.skillId);
  }

  const whereClause = conditions.join(' AND ');
  const offset = (query.page - 1) * query.limit;

  const companies = db.prepare(`
    SELECT c.*
    FROM companies c
    WHERE ${whereClause}
    ORDER BY c.id DESC
    LIMIT ? OFFSET ?
  `).all(
    ...params,
    query.limit,
    offset,
  ) as Company[];

  const count = db.prepare(`
    SELECT COUNT(*) AS total
    FROM companies c
    WHERE ${whereClause}
  `).get(...params) as { total: number };

  return {
    items: companies.map(toCompanyProfile),
    page: query.page,
    limit: query.limit,
    total: count.total,
  };
}

// 추천 기업 조회
export function getRecommendations(userId: number) {
  const myCompany = getMyCompany(userId);

  const companies = db.prepare(`
    SELECT *
    FROM companies
    WHERE id != ?
  `).all(myCompany.id) as Company[];

  return companies
    .map(toCompanyProfile)
    .map((company) =>
      calculateMatch(myCompany, company),
    )
    .sort(
      (a, b) =>
        b.matchScore - a.matchScore || a.id - b.id,
    );
}