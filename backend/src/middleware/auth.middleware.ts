import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { db } from '../database/connection.js';
import { AppError } from '../utils/app-error.js';
import { verifyAccessToken } from '../utils/jwt.js';

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(
        '로그인이 필요한 서비스입니다.',
        401,
      );
    }

    const [scheme, token, ...rest] =
      authorization.split(' ');

    if (
      scheme?.toLowerCase() !== 'bearer' ||
      !token ||
      rest.length > 0
    ) {
      throw new AppError(
        '올바르지 않은 인증 형식입니다.',
        401,
      );
    }

    const authUser = verifyAccessToken(token);

    const user = db
      .prepare('SELECT id, email FROM users WHERE id = ?')
      .get(authUser.id) as
      | { id: number; email: string }
      | undefined;

    if (!user) {
      throw new AppError(
        '유효하지 않은 사용자입니다.',
        401,
      );
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}