export interface BitElevatePathSummary {
  id: number;
  slug: string;
  title: string;
  summary: string;
  skills: string[];
  durationWeeks: number;
  level: string;
  imageUrl: string;
}

export interface RoleItem {
  id: number;
  slug: string;
  title: string;
  department: string;
  type: 'Full-Time' | 'Internship' | string;
  experience: string;
  location: string;
  summary: string;
  responsibilities: string[];
  skills: string[];
  bitElevatePath: BitElevatePathSummary | null;
  matchScore?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
  createdAt: string;
}

export interface BitElevatePathItem extends BitElevatePathSummary {
  roles: Array<{
    id: number;
    slug: string;
    title: string;
    department: string;
    type: string;
    location: string;
  }>;
  createdAt: string;
}

export interface ApplicationRecord {
  id: number;
  roleId: number;
  roleSlug: string;
  roleTitle: string;
  roleDepartment: string;
  roleLocation: string;
  fullName: string;
  email: string;
  portfolioUrl: string;
  githubUrl: string | null;
  experience: string;
  note: string;
  status: string;
  createdAt: string;
}

export interface SeoRouteReport {
  path: string;
  label: string;
  title: string;
  description: string;
  canonical: string;
  schemaType: string;
  jsonLd: Record<string, unknown>;
}
