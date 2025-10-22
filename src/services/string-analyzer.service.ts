import crypto from 'crypto';
import { StringProperties } from '../types';

export class StringAnalyzerService {
  static analyzeString(value: string): StringProperties {
    const length = value.length;
    const isPalindrome = this.checkPalindrome(value);
    const uniqueCharacters = this.countUniqueCharacters(value);
    const wordCount = this.countWords(value);
    const sha256Hash = this.computeSHA256(value);
    const characterFrequencyMap = this.buildCharacterFrequencyMap(value);

    return {
      length,
      is_palindrome: isPalindrome,
      unique_characters: uniqueCharacters,
      word_count: wordCount,
      sha256_hash: sha256Hash,
      character_frequency_map: characterFrequencyMap,
    };
  }

  private static checkPalindrome(str: string): boolean {
    const normalized = str.toLowerCase().replace(/\s/g, '');
    const reversed = normalized.split('').reverse().join('');
    return normalized === reversed;
  }

  private static countUniqueCharacters(str: string): number {
    const uniqueChars = new Set(str);
    return uniqueChars.size;
  }

  private static countWords(str: string): number {
    const trimmed = str.trim();
    if (trimmed === '') return 0;

    const words = trimmed.split(/\s+/);
    return words.length;
  }

  private static computeSHA256(str: string): string {
    return crypto.createHash('sha256').update(str).digest('hex');
  }

  private static buildCharacterFrequencyMap(str: string): Record<string, number> {
    const frequencyMap: Record<string, number> = {};

    for (const char of str) {
      frequencyMap[char] = (frequencyMap[char] || 0) + 1;
    }

    return frequencyMap;
  }

  static matchesFilters(
    properties: StringProperties,
    value: string,
    filters: {
      is_palindrome?: boolean;
      min_length?: number;
      max_length?: number;
      word_count?: number;
      contains_character?: string;
    }
  ): boolean {
    if (filters.is_palindrome !== undefined && properties.is_palindrome !== filters.is_palindrome) {
      return false;
    }

    if (filters.min_length !== undefined && properties.length < filters.min_length) {
      return false;
    }

    if (filters.max_length !== undefined && properties.length > filters.max_length) {
      return false;
    }

    if (filters.word_count !== undefined && properties.word_count !== filters.word_count) {
      return false;
    }

    if (filters.contains_character !== undefined && !value.includes(filters.contains_character)) {
      return false;
    }

    return true;
  }
}
