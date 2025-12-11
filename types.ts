export enum AppStep {
  ONBOARDING = 0,
  UPLOAD_USER = 1,
  UPLOAD_CLOTH = 2,
  PROCESSING = 3,
  RESULT = 4,
}

export interface FitAnalysis {
  shoulderFit: number; // 1-5
  lengthFit: number; // 1-5
  overallMatch: number; // 1-5
  comment: string;
  recommendation: string;
}

export interface AppState {
  step: AppStep;
  userImage: string | null;
  clothImage: string | null;
  generatedImage: string | null;
  analysis: FitAnalysis | null;
  isProcessing: boolean;
  error: string | null;
}

export enum FileType {
  USER = 'USER',
  CLOTH = 'CLOTH',
}