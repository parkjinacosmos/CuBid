import { z } from 'zod';

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .email('올바른 이메일 형식을 입력해 주세요.')
    .toLowerCase(),

  password: z
    .string()
    .min(8, '비밀번호는 8자 이상이어야 합니다.')
    .max(72, '비밀번호가 너무 깁니다.')
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= 72,
      '비밀번호는 72바이트 이하여야 합니다.',
    ),
});

export const loginSchema = signupSchema;

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;