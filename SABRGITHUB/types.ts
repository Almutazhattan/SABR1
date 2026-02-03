export interface Person {
  id: string;
  name: string;
  role: string;
  relevance: number; // 0-100
  photoUrl?: string;
  summary?: string;
  biography?: string;
  connections?: Connection[];
  news?: NewsArticle[];
  statements?: Statement[];
  verificationStatus?: 'verified' | 'unverified' | 'suspicious';
  confidence?: number;
}

export interface Connection {
  targetId: string;
  targetName: string;
  type: 'work' | 'family' | 'financial' | 'political' | 'social';
  description: string;
}

export interface NewsArticle {
  title: string;
  source: string;
  date: string;
  url: string;
  snippet: string;
}

export interface Statement {
  text: string;
  date: string;
  platform: string;
  sourceUrl?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CaseAnalysis {
  mainTopic: string;
  summary: string;
  persons: { name: string; role: string; relevance: number }[];
  organizations: string[];
  locations: string[];
  dates: { date: string; event: string }[];
  themes: string[];
  keywords: string[];
  suggestedAngles: string[];
  groundingSources?: GroundingSource[];
}

export interface Roadmap {
  angles: { title: string; description: string; priority: 'high' | 'medium' | 'low' }[];
  questions: {
    general: string[];
    provocative: string[];
    deep: string[];
  };
  script: {
    intro: string;
    body: string;
    conclusion: string;
  };
  sources: string[];
}