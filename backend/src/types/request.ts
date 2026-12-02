import type { CompanyProfile } from './company.js';

export type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';

export interface CollaborationRequest {
  id: number;
  sender_id: number;
  receiver_id: number;
  message: string | null;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface RequestDetail {
  id: number;
  sender: CompanyProfile;
  receiver: CompanyProfile;
  message: string | null;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Match {
  id: number;
  company: CompanyProfile;
  matchedAt: string;
}