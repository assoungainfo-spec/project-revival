import type { Student, Subject } from './schoolData';

export type SubjectResult = {
  name: string;
  coefficient: number;
  maxScore: number;
  average: number;
  percentage: number;
  totalPoints: number;
  totalMax: number;
  gradeCount: number;
  mention: string;
};

export type StudentResult = {
  generalAverage: number;
  weightedAverage: number;
  totalPoints: number;
  totalCoefficients: number;
  percentage: number;
  rank: number;
  totalStudents: number;
  mention: string;
  successRate: boolean;
  subjectResults: SubjectResult[];
};

export function calculateSubjectAverage(subject: Subject): SubjectResult {
  const totalPoints = subject.grades.reduce((sum, g) => sum + g.score * (g.type === 'composition' ? 2 : 1), 0);
  const totalWeight = subject.grades.reduce((sum, g) => sum + (g.type === 'composition' ? 2 : 1), 0);
  const totalMax = subject.grades.reduce((sum, g) => sum + g.max * (g.type === 'composition' ? 2 : 1), 0);
  const average = totalPoints / totalWeight;
  const percentage = (totalPoints / totalMax) * 100;
  const mention = getMention(average, subject.maxScore);
  return {
    name: subject.name,
    coefficient: subject.coefficient,
    maxScore: subject.maxScore,
    average: Math.round(average * 100) / 100,
    percentage: Math.round(percentage * 10) / 10,
    totalPoints: Math.round(totalPoints * 100) / 100,
    totalMax,
    gradeCount: subject.grades.length,
    mention,
  };
}

export function calculateStudentResult(student: Student, allStudents: Student[]): StudentResult {
  const subjectResults = student.subjects.map(calculateSubjectAverage);
  const totalPoints = subjectResults.reduce((sum, s) => sum + s.average * s.coefficient, 0);
  const totalCoefficients = subjectResults.reduce((sum, s) => sum + s.coefficient, 0);
  const weightedAverage = totalPoints / totalCoefficients;
  const generalMax = 20;
  const percentage = (weightedAverage / generalMax) * 100;

  const allAverages = allStudents.map((s) => {
    const subs = s.subjects.map(calculateSubjectAverage);
    const tp = subs.reduce((sum, sub) => sum + sub.average * sub.coefficient, 0);
    const tc = subs.reduce((sum, sub) => sum + sub.coefficient, 0);
    return tp / tc;
  });
  const sorted = [...allAverages].sort((a, b) => b - a);
  const rank = sorted.findIndex((a) => Math.abs(a - weightedAverage) < 0.001) + 1;

  return {
    generalAverage: Math.round(weightedAverage * 100) / 100,
    weightedAverage: Math.round(weightedAverage * 100) / 100,
    totalPoints: Math.round(totalPoints * 100) / 100,
    totalCoefficients,
    percentage: Math.round(percentage * 10) / 10,
    rank,
    totalStudents: allStudents.length,
    mention: getMention(weightedAverage, generalMax),
    successRate: weightedAverage >= 10,
    subjectResults,
  };
}

export function getMention(average: number, max: number): string {
  const pct = (average / max) * 100;
  if (pct >= 80) return 'Félicitations';
  if (pct >= 60) return 'Encouragements';
  if (pct >= 50) return 'Tableau d\'honneur';
  return 'Insuffisant';
}

export function formatFCFA(amount: number): string {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
