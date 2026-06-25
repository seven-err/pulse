import { resetDemoStore } from "../data/demoStore";

const TOKEN_KEY = "pulse_session_token";
const SCHOOL_KEY = "pulse_school_name";

export function getSessionToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setSessionToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SCHOOL_KEY);
  resetDemoStore();
}

export function getSchoolName(): string | null {
  return localStorage.getItem(SCHOOL_KEY);
}

export function setSchoolName(name: string) {
  localStorage.setItem(SCHOOL_KEY, name);
}

export function hasSession(): boolean {
  return Boolean(getSessionToken());
}
