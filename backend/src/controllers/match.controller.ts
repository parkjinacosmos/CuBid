import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import * as matchService from '../services/match.service.js';

import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/app-error.js';

export function getMatches(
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

    const matches = matchService.getMatches(
      req.user.id,
    );

    sendSuccess(
      res,
      matches,
      '매칭 내역 조회에 성공했습니다.',
    );
  } catch (error) {
    next(error);
  }
}