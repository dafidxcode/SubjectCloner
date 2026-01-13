
export interface CharacterProfile {
  name?: string;
  physicalTraits: string;
  clothing: string;
  style: string;
  lighting: string;
  expression: string;
  nanoBananaPrompt: string;
  veo3Prompt: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface GeneratedAsset {
  type: 'image' | 'video';
  url: string;
  timestamp: number;
}
