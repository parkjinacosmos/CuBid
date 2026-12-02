import { z } from 'zod';

export const createRequestSchema = z.object({
  receiverId: z
    .number()
    .int()
    .positive('올바른 기업 ID를 입력해 주세요.'),

  message: z
    .string()
    .trim()
    .max(1000, '협업 메시지는 1000자 이하여야 합니다.')
    .optional(),
});

export const requestIdSchema = z.coerce
  .number()
  .int()
  .positive();

export type CreateRequestInput = z.infer<
  typeof createRequestSchema
>;