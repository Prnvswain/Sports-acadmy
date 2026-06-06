export interface AcademyProfile {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  status: string;
}

export interface SportItem {
  id: string;
  academyId: string;
  name: string;
  description: string | null;
  fee: number;
  isActive: boolean;
}

export interface BatchItem {
  id: string;
  academyId: string;
  sportId: string;
  name: string;
  status: string;
}

export interface CoachItem {
  id: string;
  academyId: string;
  name: string;
  phone: string | null;
  isActive: boolean;
}

export interface StudentItem {
  id: string;
  academyId: string;
  name: string;
  phone: string | null;
  isActive: boolean;
}
