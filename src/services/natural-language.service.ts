import { FilterOptions, AppError } from '../types';

export class NaturalLanguageService {
  static parseQuery(query: string): FilterOptions {
    const lowerQuery = query.toLowerCase();
    const filters: FilterOptions = {};

    try {
      if (lowerQuery.includes('palindrom')) {
        filters.is_palindrome = true;
      }

      if (lowerQuery.includes('single word')) {
        filters.word_count = 1;
      } else if (lowerQuery.includes('two word')) {
        filters.word_count = 2;
      } else if (lowerQuery.includes('three word')) {
        filters.word_count = 3;
      }

      const longerThanMatch = lowerQuery.match(/longer than (\d+)/);
      if (longerThanMatch) {
        filters.min_length = parseInt(longerThanMatch[1]) + 1;
      }

      const shorterThanMatch = lowerQuery.match(/shorter than (\d+)/);
      if (shorterThanMatch) {
        filters.max_length = parseInt(shorterThanMatch[1]) - 1;
      }

      const atLeastMatch = lowerQuery.match(/at least (\d+) characters?/);
      if (atLeastMatch) {
        filters.min_length = parseInt(atLeastMatch[1]);
      }

      const atMostMatch = lowerQuery.match(/at most (\d+) characters?/);
      if (atMostMatch) {
        filters.max_length = parseInt(atMostMatch[1]);
      }

      const containsLetterMatch = lowerQuery.match(/contain(?:s|ing)? (?:the )?letter ([a-z])/);
      if (containsLetterMatch) {
        filters.contains_character = containsLetterMatch[1];
      }

      if (lowerQuery.includes('first vowel')) {
        filters.contains_character = 'a';
      } else if (lowerQuery.includes('last vowel')) {
        filters.contains_character = 'u';
      }

      if (Object.keys(filters).length === 0) {
        throw new AppError(400, 'Unable to parse natural language query');
      }

      this.validateFilters(filters);

      return filters;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(400, 'Unable to parse natural language query');
    }
  }

  // Validates that the query makes logical sense
  private static validateFilters(filters: FilterOptions): void {
    if (filters.min_length && filters.max_length) {
      if (filters.min_length > filters.max_length) {
        throw new AppError(422, 'Minimum length cannot be greater than maximum length');
      }
    }
  }
}
