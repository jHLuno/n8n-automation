export type ArticleType = "service" | "explainer" | "commercial" | "blog" | "auto";

export interface ParsedTelegramRequest {
  topic: string;
  type: ArticleType;
  city?: string;
  audience?: string;
  requestedLength?: number;
  rawText: string;
}

export interface KeywordSet {
  primary_keyword: string;
  high_frequency_keywords: string[];
  medium_tail_keywords: string[];
  long_tail_keywords: string[];
  geo_keywords: string[];
  search_intent: string;
  recommended_angle: string;
}

export interface ArticleDraft {
  title: string;
  description: string;
  slug: string;
  body: string;
  keyword_usage_notes: string;
  geo_notes: string;
  compliance_notes: string;
}

export interface ValidationIssue {
  code: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  stats: Record<string, number | string | boolean>;
}
