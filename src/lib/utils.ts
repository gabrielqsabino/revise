import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2, 5); }
export function todayStr() { return new Date().toISOString().split('T')[0]; }
export function addDays(ds: string, n: number) {
  const d = new Date(ds + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}
export function fmtDate(ds: string | null) {
  if (!ds) return '—';
  const d = new Date(ds + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}
export function fmtDateFull(ds: string | null) {
  if (!ds) return '—';
  const d = new Date(ds + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
}
export function isOverdue(ds: string) { return ds < todayStr(); }
export function clamp(v: number, lo: number, hi: number) { return Math.min(hi, Math.max(lo, v)); }

export function getInterval(pct: number) {
  if (pct < 30) return 1;
  if (pct < 45) return 2;
  if (pct < 60) return 4;
  if (pct < 70) return 7;
  if (pct < 80) return 14;
  if (pct < 90) return 21;
  if (pct < 95) return 35;
  return 60;
}

export function getBoundedInterval(pct: number, revNum: number, studyDateStr: string, examDateStr?: string) {
  let delta = getInterval(pct);
  if (examDateStr) {
    const studyDate = new Date(studyDateStr + 'T12:00:00');
    const examDate = new Date(examDateStr + 'T12:00:00');
    const daysToExam = Math.max(0, Math.floor((examDate.getTime() - studyDate.getTime()) / (1000 * 60 * 60 * 24)));
    const reviewsRemaining = Math.max(2 - revNum, 1);
    const maxDelta = Math.floor(daysToExam / reviewsRemaining);
    delta = Math.min(delta, Math.max(1, maxDelta));
  }
  return delta;
}

export function intervalLabel(pct: number) {
  const d = getInterval(pct);
  if (d === 1) return '1 dia';
  if (d < 7) return `${d} dias`;
  if (d === 7) return '1 semana';
  if (d < 30) return `${Math.round(d/7)} semanas`;
  if (d < 60) return '1 mês';
  return '2 meses';
}
