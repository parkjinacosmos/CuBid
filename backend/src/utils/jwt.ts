import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';
import type { AuthUser } from '../types/auth.js';
import { AppError } from './app-error.js';

export function generateAccessToken(user: AuthUser): string {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
    },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn:
        env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    },
  );
}

export function verifyAccessToken(token: string): AuthUser {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (
      typeof decoded === 'string' ||
      typeof decoded.userId !== 'number' ||
      typeof decoded.email !== 'string'
    ) {
      throw new AppError('유효하지 않은 토큰입니다.', 401);
    }

    return {
      id: decoded.userId,
      email: decoded.email,
    };
  } catch {
    throw new AppError(
      '유효하지 않거나 만료된 토큰입니다.',
      401,
    );
  }
}