
export type ToneType = 'professional' | 'casual' | 'academic' | 'creative' | 'direct';

export interface Correction {
  original: string;
  replacement: string;
  explanation: string;
  type: 'grammar' | 'spelling' | 'punctuation' | 'style' | 'clarity';
}

export interface AnalysisResult {
  improvedText: string;
  corrections: Correction[];
  overallFeedback: string;
  readabilityScore: number;
}

export interface HistoryItem {
  id: string;
  originalText: string;
  improvedText: string;
  timestamp: number;
  tone: ToneType;
}
