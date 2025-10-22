import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '../../generated/prisma/client';
import { StringAnalyzerService } from '../services/string-analyzer.service';
import { NaturalLanguageService } from '../services/natural-language.service';
import { createStringSchema, filterQuerySchema } from '../utils/validators';
import { AppError, AnalyzedStringResponse } from '../types';

const router = Router();
const prisma = new PrismaClient();

interface DatabaseRecord {
  id: string;
  value: string;
  length: number;
  isPalindrome: boolean;
  uniqueCharacters: number;
  wordCount: number;
  sha256Hash: string;
  characterFrequencyMap: unknown;
  createdAt: Date;
}

interface WhereClause {
  isPalindrome?: boolean;
  length?: {
    gte?: number;
    lte?: number;
  };
  wordCount?: number;
}

interface FilterOptions {
  is_palindrome?: boolean;
  min_length?: number;
  max_length?: number;
  word_count?: number;
  contains_character?: string;
}

function formatResponse(record: DatabaseRecord): AnalyzedStringResponse {
  return {
    id: record.id,
    value: record.value,
    properties: {
      length: record.length,
      is_palindrome: record.isPalindrome,
      unique_characters: record.uniqueCharacters,
      word_count: record.wordCount,
      sha256_hash: record.sha256Hash,
      character_frequency_map: (record.characterFrequencyMap as Record<string, number>) || {},
    },
    created_at: record.createdAt.toISOString(),
  };
}

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { value } = createStringSchema.parse(req.body);

    const properties = StringAnalyzerService.analyzeString(value) as {
      length: number;
      is_palindrome: boolean;
      unique_characters: number;
      word_count: number;
      sha256_hash: string;
      character_frequency_map: Record<string, number>;
    };

    const existing = await prisma.analyzedString.findUnique({
      where: { value },
    });

    if (existing) {
      throw new AppError(409, 'String already exists in the system');
    }

    // Store in database
    const record = (await prisma.analyzedString.create({
      data: {
        id: properties.sha256_hash,
        value,
        length: properties.length,
        isPalindrome: properties.is_palindrome,
        uniqueCharacters: properties.unique_characters,
        wordCount: properties.word_count,
        sha256Hash: properties.sha256_hash,
        characterFrequencyMap: properties.character_frequency_map,
      },
    })) as DatabaseRecord;

    console.log(`[${new Date().toISOString()}] Created string: "${value}"`);

    res.status(201).json(formatResponse(record));
  } catch (error) {
    next(error);
  }
});

router.get('/:string_value', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { string_value } = req.params;

    const record = (await prisma.analyzedString.findUnique({
      where: { value: string_value },
    })) as DatabaseRecord | null;

    if (!record) {
      throw new AppError(404, 'String does not exist in the system');
    }

    res.status(200).json(formatResponse(record));
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = filterQuerySchema.parse(req.query) as FilterOptions;

    const whereClause: WhereClause = {};

    if (filters.is_palindrome !== undefined) {
      whereClause.isPalindrome = filters.is_palindrome;
    }

    if (filters.min_length !== undefined) {
      whereClause.length = { ...whereClause.length, gte: filters.min_length };
    }

    if (filters.max_length !== undefined) {
      whereClause.length = { ...whereClause.length, lte: filters.max_length };
    }

    if (filters.word_count !== undefined) {
      whereClause.wordCount = filters.word_count;
    }

    let records = (await prisma.analyzedString.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    })) as DatabaseRecord[];

    if (filters.contains_character) {
      records = records.filter((record: { value: string }) =>
        record.value.includes(filters.contains_character!)
      );
    }

    const formattedData = records.map(formatResponse);

    res.status(200).json({
      data: formattedData,
      count: formattedData.length,
      filters_applied: filters,
    });
  } catch (error) {
    next(error);
  }
});

// Filter strings using natural language prompt (POST)
router.post(
  '/filter-by-natural-language',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Accept either { prompt } (preferred) or { query } (backwards-compatible)
      const body = (req.body ?? {}) as { prompt?: unknown; query?: unknown };
      const prompt =
        typeof body.prompt === 'string'
          ? body.prompt
          : typeof body.query === 'string'
            ? body.query
            : undefined;

      if (!prompt || typeof prompt !== 'string') {
        throw new AppError(
          400,
          'Missing or invalid prompt in request body. Provide JSON: { "prompt": "your natural language filter" }'
        );
      }

      const parsedFilters = NaturalLanguageService.parseQuery(prompt) as FilterOptions;

      const whereClause: WhereClause = {};

      if (parsedFilters.is_palindrome !== undefined) {
        whereClause.isPalindrome = parsedFilters.is_palindrome;
      }

      if (parsedFilters.min_length !== undefined) {
        whereClause.length = {
          ...whereClause.length,
          gte: parsedFilters.min_length,
        };
      }

      if (parsedFilters.max_length !== undefined) {
        whereClause.length = {
          ...whereClause.length,
          lte: parsedFilters.max_length,
        };
      }

      if (parsedFilters.word_count !== undefined) {
        whereClause.wordCount = parsedFilters.word_count;
      }

      let records = (await prisma.analyzedString.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
      })) as DatabaseRecord[];

      if (parsedFilters.contains_character) {
        records = records.filter((record: { value: string }) =>
          record.value.includes(parsedFilters.contains_character!)
        );
      }

      const formattedData = records.map(formatResponse);

      res.status(200).json({
        data: formattedData,
        count: formattedData.length,
        interpreted_prompt: {
          original: prompt,
          parsed_filters: parsedFilters,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:string_value', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { string_value } = req.params;

    const record = (await prisma.analyzedString.findUnique({
      where: { value: string_value },
    })) as DatabaseRecord | null;

    if (!record) {
      throw new AppError(404, 'String does not exist in the system');
    }

    await prisma.analyzedString.delete({
      where: { value: string_value },
    });

    console.log(`[${new Date().toISOString()}] Deleted string: "${string_value}"`);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
