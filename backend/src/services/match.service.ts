import { db } from '../database/connection.js';

import {
  requireCompany,
  getCompanyById,
} from './company.service.js';

import type {
  CollaborationRequest,
  Match,
} from '../types/request.js';

// 매칭된 기업 목록 조회
export function getMatches(userId: number): Match[] {
  const myCompany = requireCompany(userId);

  const requests = db.prepare(`
    SELECT *
    FROM collaboration_requests
    WHERE status = 'ACCEPTED'
      AND (sender_id = ? OR receiver_id = ?)
    ORDER BY updated_at DESC, id DESC
  `).all(
    myCompany.id,
    myCompany.id,
  ) as CollaborationRequest[];

  return requests.map((request) => {
    const matchedCompanyId =
      request.sender_id === myCompany.id
        ? request.receiver_id
        : request.sender_id;

    return {
      id: request.id,
      company: getCompanyById(matchedCompanyId),
      matchedAt: request.updated_at,
    };
  });
}