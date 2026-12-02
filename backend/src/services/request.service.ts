import { db } from '../database/connection.js';
import { AppError } from '../utils/app-error.js';

import {
  requireCompany,
  getCompanyById,
} from './company.service.js';

import type {
  CollaborationRequest,
  RequestDetail,
} from '../types/request.js';

import type {
  CreateRequestInput,
} from '../schemas/request.schema.js';

// 협업 요청 상세 응답 변환
function toRequestDetail(
  request: CollaborationRequest,
): RequestDetail {
  return {
    id: request.id,
    sender: getCompanyById(request.sender_id),
    receiver: getCompanyById(request.receiver_id),
    message: request.message,
    status: request.status,
    createdAt: request.created_at,
    updatedAt: request.updated_at,
  };
}

// 협업 요청 ID로 조회
function findRequestById(
  requestId: number,
): CollaborationRequest {
  const request = db.prepare(`
    SELECT *
    FROM collaboration_requests
    WHERE id = ?
  `).get(requestId) as
    | CollaborationRequest
    | undefined;

  if (!request) {
    throw new AppError(
      '존재하지 않는 협업 요청입니다.',
      404,
    );
  }

  return request;
}

// 협업 요청 생성
export function createRequest(
  userId: number,
  input: CreateRequestInput,
): RequestDetail {
  const transaction = db.transaction(() => {
    const myCompany = requireCompany(userId);

    if (myCompany.id === input.receiverId) {
      throw new AppError(
        '본인 기업에는 협업 요청을 보낼 수 없습니다.',
        400,
      );
    }

    // 상대 기업 존재 여부 확인
    getCompanyById(input.receiverId);

    // 양방향 중복 요청 확인
    const existingRequest = db.prepare(`
      SELECT id, status
      FROM collaboration_requests
      WHERE (
        (sender_id = ? AND receiver_id = ?)
        OR
        (sender_id = ? AND receiver_id = ?)
      )
      AND status IN ('PENDING', 'ACCEPTED')
    `).get(
      myCompany.id,
      input.receiverId,
      input.receiverId,
      myCompany.id,
    ) as
      | { id: number; status: string }
      | undefined;

    if (existingRequest) {
      if (existingRequest.status === 'ACCEPTED') {
        throw new AppError(
          '이미 매칭된 기업입니다.',
          409,
        );
      }

      throw new AppError(
        '이미 진행 중인 협업 요청이 있습니다.',
        409,
      );
    }

    const result = db.prepare(`
      INSERT INTO collaboration_requests (
        sender_id,
        receiver_id,
        message,
        status
      )
      VALUES (?, ?, ?, 'PENDING')
    `).run(
      myCompany.id,
      input.receiverId,
      input.message || null,
    );

    const request = findRequestById(
      Number(result.lastInsertRowid),
    );

    return toRequestDetail(request);
  });

  return transaction.immediate();
}

// 보낸 협업 요청 조회
export function getSentRequests(
  userId: number,
): RequestDetail[] {
  const myCompany = requireCompany(userId);

  const requests = db.prepare(`
    SELECT *
    FROM collaboration_requests
    WHERE sender_id = ?
    ORDER BY id DESC
  `).all(myCompany.id) as CollaborationRequest[];

  return requests.map(toRequestDetail);
}

// 받은 협업 요청 조회
export function getReceivedRequests(
  userId: number,
): RequestDetail[] {
  const myCompany = requireCompany(userId);

  const requests = db.prepare(`
    SELECT *
    FROM collaboration_requests
    WHERE receiver_id = ?
    ORDER BY id DESC
  `).all(myCompany.id) as CollaborationRequest[];

  return requests.map(toRequestDetail);
}

// 협업 요청 상태 변경
function updateRequestStatus(
  userId: number,
  requestId: number,
  status: 'ACCEPTED' | 'REJECTED',
): RequestDetail {
  const transaction = db.transaction(() => {
    const myCompany = requireCompany(userId);
    const request = findRequestById(requestId);

    // 요청을 받은 기업만 상태 변경 가능
    if (request.receiver_id !== myCompany.id) {
      throw new AppError(
        '협업 요청을 처리할 권한이 없습니다.',
        403,
      );
    }

    // 대기 상태에서만 처리 가능
    if (request.status !== 'PENDING') {
      throw new AppError(
        '이미 처리된 협업 요청입니다.',
        409,
      );
    }

    const result = db.prepare(`
      UPDATE collaboration_requests
      SET
        status = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
        AND receiver_id = ?
        AND status = 'PENDING'
    `).run(
      status,
      requestId,
      myCompany.id,
    );

    if (result.changes !== 1) {
      throw new AppError(
        '협업 요청 상태를 변경할 수 없습니다.',
        409,
      );
    }

    return toRequestDetail(
      findRequestById(requestId),
    );
  });

  return transaction.immediate();
}

// 협업 요청 수락
export function acceptRequest(
  userId: number,
  requestId: number,
): RequestDetail {
  return updateRequestStatus(
    userId,
    requestId,
    'ACCEPTED',
  );
}

// 협업 요청 거절
export function rejectRequest(
  userId: number,
  requestId: number,
): RequestDetail {
  return updateRequestStatus(
    userId,
    requestId,
    'REJECTED',
  );
}