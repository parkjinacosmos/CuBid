import bcrypt from 'bcryptjs';

import { db } from '../database/connection.js';
import { AppError } from '../utils/app-error.js';
import { generateAccessToken } from '../utils/jwt.js';

import type { User } from '../types/auth.js';
import type {
  SignupInput,
  LoginInput,
} from '../schemas/auth.schema.js';

const SALT_ROUNDS = 12;

export async function signup(input: SignupInput) {
  const existingUser = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(input.email);

  if (existingUser) {
    throw new AppError(
      '이미 가입된 이메일입니다.',
      409,
    );
  }

  const passwordHash = await bcrypt.hash(
    input.password,
    SALT_ROUNDS,
  );

  try {
    const result = db
      .prepare(`
        INSERT INTO users (email, password_hash)
        VALUES (?, ?)
      `)
      .run(input.email, passwordHash);

    return {
      id: Number(result.lastInsertRowid),
      email: input.email,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      throw new AppError(
        '이미 가입된 이메일입니다.',
        409,
      );
    }

    throw error;
  }
}

export async function login(input: LoginInput) {
  const user = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(input.email) as User | undefined;

  if (!user) {
    throw new AppError(
      '이메일 또는 비밀번호가 올바르지 않습니다.',
      401,
    );
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password_hash,
  );

  if (!isPasswordValid) {
    throw new AppError(
      '이메일 또는 비밀번호가 올바르지 않습니다.',
      401,
    );
  }

  const company = db
    .prepare('SELECT id FROM companies WHERE user_id = ?')
    .get(user.id);

  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      hasCompanyProfile: Boolean(company),
    },
  };
}

export function getCurrentUser(userId: number) {
  const user = db
    .prepare(`
      SELECT id, email
      FROM users
      WHERE id = ?
    `)
    .get(userId) as
    | Pick<User, 'id' | 'email'>
    | undefined;

  if (!user) {
    throw new AppError(
      '존재하지 않는 사용자입니다.',
      404,
    );
  }

  const company = db
    .prepare('SELECT id FROM companies WHERE user_id = ?')
    .get(userId);

  return {
    id: user.id,
    email: user.email,
    hasCompanyProfile: Boolean(company),
  };
}