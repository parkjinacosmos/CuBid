import { z } from 'zod';

const skillIdsSchema = z
  .array(z.number().int().positive())
  .min(1, '역량을 하나 이상 선택해 주세요.')
  .max(20, '역량은 최대 20개까지 선택할 수 있습니다.')
  .refine(
    (ids) => new Set(ids).size === ids.length,
    '중복된 역량을 선택할 수 없습니다.',
  );

const urlSchema = z
  .string()
  .trim()
  .url('올바른 URL을 입력해 주세요.')
  .refine(
    (value) => /^https?:\/\//i.test(value),
    'HTTP 또는 HTTPS URL만 사용할 수 있습니다.',
  )
  .nullable()
  .optional();

export const createCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, '기업명을 입력해 주세요.')
    .max(100),

  industry: z
    .string()
    .trim()
    .min(1, '산업 분야를 입력해 주세요.')
    .max(100),

  description: z
    .string()
    .trim()
    .min(1, '기업 소개를 입력해 주세요.')
    .max(2000),

  offeredSkillIds: skillIdsSchema,
  requiredSkillIds: skillIdsSchema,

  collaborationField: z
    .string()
    .trim()
    .max(200)
    .nullable()
    .optional(),

  companySize: z
    .string()
    .trim()
    .max(50)
    .nullable()
    .optional(),

  location: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  logoUrl: urlSchema,
  websiteUrl: urlSchema,
});

export const updateCompanySchema = createCompanySchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    '수정할 정보를 입력해 주세요.',
  );

export const companyQuerySchema = z.object({
  keyword: z.string().trim().max(100).optional(),
  industry: z.string().trim().max(100).optional(),
  skillId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const companyIdSchema = z.coerce
  .number()
  .int()
  .positive();

export type CreateCompanyInput = z.infer<
  typeof createCompanySchema
>;

export type UpdateCompanyInput = z.infer<
  typeof updateCompanySchema
>;

export type CompanyQuery = z.infer<
  typeof companyQuerySchema
>;