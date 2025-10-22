export interface StringProperties {
  length: number;
  is_palindrome: boolean;
  unique_characters: number;
  word_count: number;
  sha256_hash: string;
  character_frequency_map: Record<string, number>;
}

export interface AnalyzedStringResponse {
  id: string;
  value: string;
  properties: StringProperties;
  created_at: string;
}

export interface FilterOptions {
  is_palindrome?: boolean;
  min_length?: number;
  max_length?: number;
  word_count?: number;
  contains_character?: string;
}

export interface GetAllStringsResponse {
  data: AnalyzedStringResponse[];
  count: number;
  filters_applied: FilterOptions;
}

export interface NaturalLanguageQueryResponse {
  data: AnalyzedStringResponse[];
  count: number;
  interpreted_query: {
    original: string;
    parsed_filters: FilterOptions;
  };
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
