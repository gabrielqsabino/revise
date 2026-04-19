import { useState, useEffect } from 'react';

export type Status = 'completed' | 'scheduled' | 'late' | 'pe';

export interface Record {
  id: string;
  parentId: string | null;
  area: string;
  topic: string;
  studyDate: string | null;
  scheduledDate: string;
  duration: number | null;
  totalQ: number | null;
  correctQ: number | null;
  pct: number | null;
  revNum: number;
  status: 'completed' | 'scheduled';
  reviewNotes?: string;
}

export interface SubjectTheme {
  id: string;
  name: string;
  seen?: boolean;
  reviewed?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  themes: SubjectTheme[];
}

export interface Goals {
  weeklyHours: number;
  weeklyQuestions: number;
  targetPct: number;
  userName: string;
  examDate?: string;
}

export interface Member {
  name: string;
  streak: number;
  pct: number;
  questions: number;
  avatar: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
}

const DEFAULT_GOALS: Goals = { weeklyHours: 20, weeklyQuestions: 200, targetPct: 70, userName: 'Você' };
const DEFAULT_GROUPS: Group[] = [{
  id: 'g1', name: 'Turma Residência',
  members: [
    { name: 'Ana Lima', streak: 12, pct: 82, questions: 510, avatar: 'AL' },
    { name: 'Pedro Costa', streak: 5, pct: 71, questions: 380, avatar: 'PC' },
    { name: 'Maria Silva', streak: 9, pct: 85, questions: 490, avatar: 'MS' }
  ]
}];

let _records: Record[] = [];
let _goals: Goals = DEFAULT_GOALS;
let _groups: Group[] = DEFAULT_GROUPS;
let _subjects: Subject[] = [];
let _loaded = false;

try {
  const r = localStorage.getItem('revise_records');
  if (r) _records = JSON.parse(r);
  const g = localStorage.getItem('revise_goals');
  if (g) _goals = { ...DEFAULT_GOALS, ...JSON.parse(g) };
  const gr = localStorage.getItem('revise_groups');
  if (gr) _groups = JSON.parse(gr);
  const s = localStorage.getItem('revise_subjects');
  if (s) _subjects = JSON.parse(s);
  _loaded = true;
} catch (e) {
  console.error(e);
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

const save = () => {
    localStorage.setItem('revise_records', JSON.stringify(_records));
    localStorage.setItem('revise_goals', JSON.stringify(_goals));
    localStorage.setItem('revise_groups', JSON.stringify(_groups));
    localStorage.setItem('revise_subjects', JSON.stringify(_subjects));
    emit();
};

export function useStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const l = () => setTick(t => t + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const setRecords = (val: any) => { _records = typeof val === 'function' ? val(_records) : val; save(); };
  const setGoals = (val: any) => { _goals = typeof val === 'function' ? val(_goals) : val; save(); };
  const setGroups = (val: any) => { _groups = typeof val === 'function' ? val(_groups) : val; save(); };
  const setSubjects = (val: any) => { _subjects = typeof val === 'function' ? val(_subjects) : val; save(); };

  const addRecord = (r: Record) => { _records = [..._records, r]; save(); };
  const updateRecord = (id: string, updates: Partial<Record>) => { _records = _records.map(r => r.id === id ? { ...r, ...updates } : r); save(); };
  const deleteRecord = (id: string) => { _records = _records.filter(r => r.id !== id); save(); };
  const clearRecords = () => { _records = []; save(); };

  const addSubject = (s: Subject) => { _subjects = [..._subjects, s]; save(); };
  const updateSubject = (id: string, name: string) => { _subjects = _subjects.map(s => s.id === id ? { ...s, name } : s); save(); };
  const deleteSubject = (id: string) => { _subjects = _subjects.filter(s => s.id !== id); save(); };

  const deleteSubjectWithRecords = (subjectId: string) => {
    const subject = _subjects.find(s => s.id === subjectId);
    if (!subject) return;
    _records = _records.filter(r => r.area !== subject.name);
    _subjects = _subjects.filter(s => s.id !== subjectId);
    save();
  };

  const deleteThemeWithRecords = (subjectId: string, themeId: string) => {
    const subject = _subjects.find(s => s.id === subjectId);
    if (!subject) return;
    const theme = subject.themes.find(t => t.id === themeId);
    if (!theme) return;
    _records = _records.filter(r => !(r.area === subject.name && r.topic === theme.name));
    
    _subjects = _subjects.map(s => {
      if (s.id !== subjectId) return s;
      return { ...s, themes: s.themes.filter(t => t.id !== themeId) };
    });
    save();
  };

  const resetAllMetrics = () => {
    _records = [];
    _goals = DEFAULT_GOALS;
    _subjects = [];
    save();
  };

  return {
    records: _records, setRecords,
    goals: _goals, setGoals,
    groups: _groups, setGroups,
    subjects: _subjects, setSubjects,
    addRecord, updateRecord, deleteRecord, clearRecords,
    addSubject, updateSubject, deleteSubject,
    deleteSubjectWithRecords, deleteThemeWithRecords, resetAllMetrics
  };
}
