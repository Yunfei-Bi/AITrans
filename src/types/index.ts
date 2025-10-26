export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export interface TranslationConfig {
  apiKey?: string;
  apiEndpoint?: string;
}

export interface APIConfig {
  apiUrl: string;
  apiKey: string;
  modelName: string;
  temperature?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string | ContentPart[];
  timestamp: number;
}

export type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface TranslationTask {
  id: string;
  fileName: string;
  sourceLanguage: string;
  targetLanguage: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  resultUrl?: string;
}

export interface TabItem {
  id: string;
  title: string;
  type: 'document' | 'translation';
  format?: 'pdf' | 'doc' | 'docx' | 'txt' | 'md' | 'image';
  content: string | File;
  isActive: boolean;
  canClose: boolean;
}

export interface SyncPosition {
  tabId: string;
  text: string;
  position: number;
}
