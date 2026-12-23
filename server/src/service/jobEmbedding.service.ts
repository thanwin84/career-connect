import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { ExperianceLevel, JobType } from '../types';
import {
  buildJobEmbeddingText,
  buildResumeEmbeddingText,
  EmbeddableJobInput,
  extractResumeKeywords,
  generateEmbedding,
  toPgVectorLiteral,
} from '../utils/embeddings';
import { ResumeContent } from '../schemas/resumeSchema';
import { toPrismaJobType } from '../utils/format';
import { logger } from '../utils/logger';
import {
  computeProvisionalRelevanceScore,
  RelevanceScoreResult,
} from '../utils/relevanceScore';

export const SEMANTIC_MIN_SIMILARITY = 0.52;
export const RESUME_MATCH_MIN_SIMILARITY = 0.45;

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'for',
  'with',
  'in',
  'on',
  'at',
  'to',
  'of',
  'by',
  'from',
  'as',
  'is',
  'are',
  'be',
]);

export const extractQueryTokens = (query: string): string[] => {
  const matches = query
    .toLowerCase()
    .match(/[a-z0-9][a-z0-9+#.-]*/g);
  if (!matches) return [];
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const raw of matches) {
    const token = raw.replace(/[.-]+$/, '');
    if (token.length < 2 || STOP_WORDS.has(token) || seen.has(token)) continue;
    seen.add(token);
    tokens.push(token);
    if (tokens.length >= 12) break;
  }
  return tokens;
};

export const upsertJobEmbedding = async (
  jobId: string,
  embedding: number[]
): Promise<void> => {
  const vectorLiteral = toPgVectorLiteral(embedding);
  await prisma.$executeRaw`
    UPDATE "Job"
    SET "embedding" = ${vectorLiteral}::vector,
        "embeddingUpdatedAt" = NOW()
    WHERE "id" = ${jobId}
  `;
};

export const indexJobEmbedding = async (
  job: EmbeddableJobInput & { id: string }
): Promise<boolean> => {
  try {
    const text = buildJobEmbeddingText(job);
    if (!text) return false;

    const embedding = await generateEmbedding(text, 'RETRIEVAL_DOCUMENT');
    if (!embedding) return false;

    await upsertJobEmbedding(job.id, embedding);
    return true;
  } catch (err) {
    logger.warn({ err, jobId: job.id }, 'Failed to index job embedding');
    return false;
  }
};

export type VectorSearchFilters = {
  page: number;
  limit: number;
  jobType?: JobType | JobType[];
  minSalary?: number;
  maxSalary?: number;
  location?: string;
  experianceLevel?: ExperianceLevel | ExperianceLevel[];
};

export type SemanticJobSearchParams = VectorSearchFilters & {
  search: string;
};

export type ResumeJobSearchParams = VectorSearchFilters & {
  resumeId: string;
  resumeUpdatedAt: Date | string;
  resumeContent: ResumeContent;
};

export type SemanticJobSearchResult = {
  ids: string[];
  matchById: Map<string, RelevanceScoreResult>;
  totalItems: number;
} | null;

type SemanticRow = {
  id: string;
  vectorScore: number;
  keywordScore: number;
  totalCount: number;
};

const executeVectorJobSearch = async ({
  embedding,
  tokens,
  minSimilarity,
  page,
  limit,
  jobType,
  minSalary,
  maxSalary,
  location,
  experianceLevel,
}: VectorSearchFilters & {
  embedding: number[];
  tokens: string[];
  minSimilarity: number;
}): Promise<SemanticJobSearchResult> => {
  const vectorLiteral = toPgVectorLiteral(embedding);
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const offset = (safePage - 1) * safeLimit;

  const keywordBoostExpr =
    tokens.length > 0
      ? Prisma.sql`(
          ${Prisma.join(
            tokens.map((tok) => {
              const pat = `%${tok}%`;
              return Prisma.sql`CASE
                WHEN (j."position" || ' ' || c."name") ILIKE ${pat} THEN 1.0
                WHEN j."description" ILIKE ${pat} THEN 0.5
                ELSE 0.0
              END`;
            }),
            ' + '
          )}
        ) / ${tokens.length}::float`
      : Prisma.sql`0.0`;

  const conditions: Prisma.Sql[] = [Prisma.sql`j."embedding" IS NOT NULL`];

  if (location && location.trim()) {
    const locPattern = `%${location.trim()}%`;
    conditions.push(
      Prisma.sql`(l."city" ILIKE ${locPattern} OR l."country" ILIKE ${locPattern})`
    );
  }

  if (Number.isFinite(minSalary) && (minSalary as number) > 0) {
    conditions.push(Prisma.sql`j."salaryMin" >= ${Number(minSalary)}`);
  }

  if (Number.isFinite(maxSalary) && (maxSalary as number) > 0) {
    conditions.push(Prisma.sql`j."salaryMax" <= ${Number(maxSalary)}`);
  }

  if (jobType) {
    const rawList = Array.isArray(jobType) ? jobType : [jobType];
    const mapped = rawList
      .filter((t) => t && t !== 'all')
      .map((t) => toPrismaJobType(t))
      .filter((t): t is NonNullable<ReturnType<typeof toPrismaJobType>> =>
        Boolean(t)
      );
    if (mapped.length > 0) {
      conditions.push(
        Prisma.sql`j."jobType"::text IN (${Prisma.join(mapped)})`
      );
    }
  }

  if (experianceLevel) {
    const rawLevels = Array.isArray(experianceLevel)
      ? experianceLevel
      : [experianceLevel];
    const filteredLevels = rawLevels.filter(Boolean);
    if (filteredLevels.length > 0) {
      conditions.push(
        Prisma.sql`j."experianceLevel"::text IN (${Prisma.join(filteredLevels)})`
      );
    }
  }

  const whereClause = Prisma.join(conditions, ' AND ');

  const rows = await prisma.$queryRaw<SemanticRow[]>`
    WITH scored AS (
      SELECT
        j."id" AS "id",
        j."createdAt" AS "createdAt",
        GREATEST(0.0, 1.0 - (j."embedding" <=> ${vectorLiteral}::vector)) AS "vectorScore",
        ${keywordBoostExpr} AS "keywordScore"
      FROM "Job" j
      INNER JOIN "Company" c ON c."id" = j."companyId"
      LEFT JOIN "Location" l ON l."id" = j."jobLocationId"
      WHERE ${whereClause}
    ),
    filtered AS (
      SELECT
        "id",
        "createdAt",
        "vectorScore",
        "keywordScore",
        ((0.80 * "vectorScore") + (0.20 * "keywordScore")) AS "rankingScore"
      FROM scored
      WHERE "vectorScore" >= ${minSimilarity} OR "keywordScore" >= 0.4
    )
    SELECT
      "id",
      "vectorScore",
      "keywordScore",
      COUNT(*) OVER()::int AS "totalCount"
    FROM filtered
    ORDER BY "rankingScore" DESC, "createdAt" DESC
    LIMIT ${safeLimit}
    OFFSET ${offset}
  `;

  if (rows.length === 0) {
    const embeddedCountRows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS "count"
      FROM "Job"
      WHERE "embedding" IS NOT NULL
    `;
    if ((embeddedCountRows[0]?.count ?? 0) === 0) {
      return null;
    }
    return {
      ids: [],
      matchById: new Map(),
      totalItems: 0,
    };
  }

  const matchById = new Map<string, RelevanceScoreResult>();
  const ids: string[] = [];
  for (const row of rows) {
    ids.push(row.id);
    matchById.set(
      row.id,
      computeProvisionalRelevanceScore(
        Number(row.vectorScore),
        Number(row.keywordScore)
      )
    );
  }

  return {
    ids,
    matchById,
    totalItems: Number(rows[0].totalCount),
  };
};

export const searchJobsSemantic = async ({
  search,
  ...filters
}: SemanticJobSearchParams): Promise<SemanticJobSearchResult> => {
  const queryEmbedding = await generateEmbedding(search, 'RETRIEVAL_QUERY');
  if (!queryEmbedding) {
    return null;
  }

  return executeVectorJobSearch({
    ...filters,
    embedding: queryEmbedding,
    tokens: extractQueryTokens(search),
    minSimilarity: SEMANTIC_MIN_SIMILARITY,
  });
};

export const searchJobsForResume = async ({
  resumeId,
  resumeUpdatedAt,
  resumeContent,
  ...filters
}: ResumeJobSearchParams): Promise<SemanticJobSearchResult> => {
  const resumeText = buildResumeEmbeddingText(resumeContent);
  if (!resumeText) {
    return null;
  }

  const cacheKey = `emb:resume:${resumeId}:${new Date(resumeUpdatedAt).toISOString()}`;
  const resumeEmbedding = await generateEmbedding(
    resumeText,
    'RETRIEVAL_QUERY',
    cacheKey
  );
  if (!resumeEmbedding) {
    return null;
  }

  return executeVectorJobSearch({
    ...filters,
    embedding: resumeEmbedding,
    tokens: extractResumeKeywords(resumeContent),
    minSimilarity: RESUME_MATCH_MIN_SIMILARITY,
  });
};
