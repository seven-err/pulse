import type { Department } from "../types/pulse";
import ccsLogo from "../assets/departments/ccs.png";
import cteLogo from "../assets/departments/cte.png";
import ccjeLogo from "../assets/departments/ccje.png";
import psychologyLogo from "../assets/departments/psychology.png";
import ncjcbeLogo from "../assets/departments/ncjcbe.png";

export interface DepartmentMeta {
  shortName: string;
  logoUrl?: string;
}

const LOGOS = {
  ccs: ccsLogo,
  cte: cteLogo,
  ccje: ccjeLogo,
  psychology: psychologyLogo,
  ncjcbe: ncjcbeLogo,
} as const;

/** Maps department IDs (local SQLite + Supabase UUIDs) to display metadata. */
export const DEPARTMENT_META: Record<string, DepartmentMeta> = {
  "dept-crmc-cte": { shortName: "CTE", logoUrl: LOGOS.cte },
  "dept-crmc-ncjcbe": { shortName: "NCJCBE", logoUrl: LOGOS.ncjcbe },
  "dept-crmc-psychology": { shortName: "Psychology", logoUrl: LOGOS.psychology },
  "dept-crmc-ccs": { shortName: "CCS", logoUrl: LOGOS.ccs },
  "dept-crmc-ccje": { shortName: "CCJE", logoUrl: LOGOS.ccje },
  "dept-crmc-shs": { shortName: "High School" },
  "dept-crmc-unknown": { shortName: "Unknown" },
  "11111111-1111-4111-8111-111111111101": { shortName: "CTE", logoUrl: LOGOS.cte },
  "11111111-1111-4111-8111-111111111102": { shortName: "NCJCBE", logoUrl: LOGOS.ncjcbe },
  "11111111-1111-4111-8111-111111111103": { shortName: "Psychology", logoUrl: LOGOS.psychology },
  "11111111-1111-4111-8111-111111111104": { shortName: "CCS", logoUrl: LOGOS.ccs },
  "11111111-1111-4111-8111-111111111105": { shortName: "CCJE", logoUrl: LOGOS.ccje },
  "11111111-1111-4111-8111-111111111106": { shortName: "High School" },
  "11111111-1111-4111-8111-111111111107": { shortName: "Unknown" },
};

export function enrichDepartment(dept: Department): Department {
  const meta = DEPARTMENT_META[dept.id];
  if (!meta) return dept;
  return { ...dept, shortName: meta.shortName, logoUrl: meta.logoUrl };
}

export function enrichDepartments(departments: Department[]): Department[] {
  return departments.map(enrichDepartment);
}
