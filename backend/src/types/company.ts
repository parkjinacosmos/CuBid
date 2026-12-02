export interface Company {
  id: number;
  user_id: number;
  name: string;
  industry: string;
  description: string;
  collaboration_field: string | null;
  company_size: string | null;
  location: string | null;
  logo_url: string | null;
  website_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
}

export type SkillType = 'OFFERED' | 'REQUIRED';

export interface CompanySkill extends Skill {
  type: SkillType;
}

export interface CompanyProfile {
  id: number;
  name: string;
  industry: string;
  description: string;
  collaborationField: string | null;
  companySize: string | null;
  location: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  offeredSkills: Skill[];
  requiredSkills: Skill[];
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedCompany extends CompanyProfile {
  matchScore: number;
  matchedOfferedSkills: string[];
  matchedRequiredSkills: string[];
}