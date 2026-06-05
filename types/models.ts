// Shared domain model types — extended as modules are built
export interface AcademyProfile {
  id: string;
  name: string;
  slug: string;
  email: string;
  logoUrl: string | null;
  subscriptionPlan: string;
  subscriptionStatus: string;
}

export interface SportItem {
  id: string;
  academyId: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface BatchItem {
  id: string;
  academyId: string;
  sportId: string;
  name: string;
  isActive: boolean;
}

export interface CoachItem {
  id: string;
  academyId: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
}

export interface StudentItem {
  id: string;
  academyId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  isActive: boolean;
}
