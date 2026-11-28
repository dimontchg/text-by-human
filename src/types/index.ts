export type SimplificationLevel =
  | 'beginner'
  | 'student'
  | 'concise'
  | 'notes'
  | 'colloquial'
  | 'scientific';

export type SourceType = 'text' | 'pdf' | 'docx' | 'image' | 'url';

export interface GlossaryItem {
  term: string;
  definition: string;
  needsReview: boolean;
}

export type FactType =
  | 'number'
  | 'date'
  | 'name'
  | 'organization'
  | 'drug'
  | 'law'
  | 'formula'
  | 'contract_reference'
  | 'other';

export type FactStatus = 'kept' | 'lost' | 'changed';

export interface FactCheckItem {
  fact: string;
  type: FactType;
  status: FactStatus;
  note: string;
}

export interface StructureItem {
  heading: string;
  level: number;
}

export interface DocumentRecord {
  id: string;
  userId: string;
  title: string;
  originalText: string;
  sourceType: SourceType;
  sourceFileUrl?: string | null;
  sourceUrl?: string | null;
  simplifiedText: string;
  glossary: GlossaryItem[];
  factChecks: FactCheckItem[];
  structure: StructureItem[];
  simplificationLevel: SimplificationLevel;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DailyLimitStatus {
  used: number;
  limit: number;
  remaining: number;
  date: string;
}

export interface ContentFilterResult {
  blocked: boolean;
  reason: string | null;
}
