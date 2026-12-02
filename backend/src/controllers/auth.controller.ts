import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import {
  signupSchema,
  loginSchema,
} from '../schemas/auth.schema.js';

import * as authService from '../services/auth.service.js';

import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/app-error.js';

export async function signup(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = signupSchema.parse(req.body);
    const user = await authService.signup(input);

    sendSuccess(
      res,
      user,
      '회원가입이 완료되었습니다.',
      201,
    );
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);

    sendSuccess(
      res,
      result,
      '로그인에 성공했습니다.',
    );
  } catch (error) {
    next(error);
  }
}

export function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    if (!req.user) {
      throw new AppError(
        '로그인이 필요합니다.',
        401,
      );
    }

    const user = authService.getCurrentUser(req.user.id);

    sendSuccess(
      res,
      user,
      '사용자 정보 조회에 성공했습니다.',
    );
  } catch (error) {
    next(error);
  }
}