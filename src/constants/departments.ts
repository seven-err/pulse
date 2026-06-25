import type { Department } from "../types/pulse";
import { isRemoteApiConfigured } from "../api/pulseApi";

export const UNKNOWN_DEPARTMENT_IDS = new Set([
  "dept-crmc-unknown",
  "11111111-1111-4111-8111-111111111107",
]);

const UNKNOWN_DEPARTMENT_LOCAL: Department = {
  id: "dept-crmc-unknown",
  name: "Unknown",
  shortName: "Unknown",
};

const UNKNOWN_DEPARTMENT_REMOTE: Department = {
  id: "11111111-1111-4111-8111-111111111107",
  name: "Unknown",
  shortName: "Unknown",
};

export function getUnknownDepartment(): Department {
  return isRemoteApiConfigured ? UNKNOWN_DEPARTMENT_REMOTE : UNKNOWN_DEPARTMENT_LOCAL;
}

/** @deprecated Use getUnknownDepartment() for environment-correct id */
export const UNKNOWN_DEPARTMENT = UNKNOWN_DEPARTMENT_LOCAL;

export function isUnknownDepartment(id: string): boolean {
  return UNKNOWN_DEPARTMENT_IDS.has(id);
}

export function withUnknownDepartment(departments: Department[]): Department[] {
  if (departments.some((d) => isUnknownDepartment(d.id))) return departments;
  return [...departments, getUnknownDepartment()];
}
