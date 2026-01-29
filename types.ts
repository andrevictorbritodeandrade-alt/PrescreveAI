export interface ExerciseDatabase {
  [key: string]: string[];
}

export interface StudentProfile {
  id?: string;
  name: string;
  age: string;
  gender: string;
  height: string;
  weight: string;
  experienceLevel: string;
  trainingFrequency: string;
  sessionDuration: string;
  objectives: string;
  neurodivergence: string;
  medicalHistory: string;
  injuryHistory: string;
  bariatric: boolean;
  medications: string;
  sleepQuality: string;
  stressLevel: string;
  exercisePreference: string;
  otherActivities: string;
  trainingSchedule: string;
  goalTimeline: string;
}

export interface PeriodizationData {
  summary: string;
  methodology: string;
  macrocycle: string;
  mesocycleFocus: string;
  clinicalNotes: string[];
}

export interface ExerciseDetails {
  name: string;
  description?: string;
  benefits?: string;
}

export interface BrainResult {
  description: string;
  benefits: string;
  visualPrompt: string;
}

export interface PrescribedExercise {
  id: string;
  name: string;
  sets: string;
  reps: string;
  rest: string;
  notes?: string;
}

export type AppView = 'teacher-login' | 'student-list' | 'workspace';