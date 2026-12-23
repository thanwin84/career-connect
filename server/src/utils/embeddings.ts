import crypto from 'crypto';
import { appConfig } from '../config/appConfig';
import { redisClient } from '../config/redis';
import { ResumeContent } from '../schemas/resumeSchema';
import { logger } from './logger';

export const EMBEDDING_DIMENSIONS = 768;

export type EmbeddingTaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

export type EmbeddableJobInput = {
  position: string;
  description?: string | null;
  jobType?: string | null;
  experianceLevel?: string | null;
  company?: { name?: string | null } | null;
  jobLocation?: {
    city?: string | null;
    country?: string | null;
  } | null;
};

export const stripHtmlToPlainText = (html: string): string => {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
};

export const buildJobEmbeddingText = (job: EmbeddableJobInput): string => {
  const parts: string[] = [];

  if (job.position?.trim()) {
    parts.push(`Job Title: ${job.position.trim()}`);
  }
  if (job.company?.name?.trim()) {
    parts.push(`Company: ${job.company.name.trim()}`);
  }
  if (job.jobType?.trim()) {
    parts.push(`Job Type: ${job.jobType.replace(/_/g, '-').trim()}`);
  }
  if (job.experianceLevel?.trim()) {
    parts.push(`Experience Level: ${job.experianceLevel.trim()}`);
  }
  const locationParts = [
    job.jobLocation?.city?.trim(),
    job.jobLocation?.country?.trim(),
  ].filter(Boolean);
  if (locationParts.length > 0) {
    parts.push(`Location: ${locationParts.join(', ')}`);
  }
  if (job.description?.trim()) {
    const plain = stripHtmlToPlainText(job.description);
    if (plain) {
      parts.push(`Description: ${plain.slice(0, 6000)}`);
    }
  }

  return parts.join('\n').trim();
};

export const buildResumeEmbeddingText = (content: ResumeContent): string => {
  const parts: string[] = [];

  if (content.personalInfo.headline?.trim()) {
    parts.push(`Target Role / Headline: ${content.personalInfo.headline.trim()}`);
  }
  if (content.summary.text?.trim()) {
    parts.push(`Summary: ${content.summary.text.trim()}`);
  }

  const techSkills = content.skills.technical
    .map((s) => s.trim())
    .filter(Boolean);
  if (techSkills.length > 0) {
    parts.push(`Technical Skills: ${techSkills.join(', ')}`);
  }

  const softSkills = content.skills.soft.map((s) => s.trim()).filter(Boolean);
  if (softSkills.length > 0) {
    parts.push(`Soft Skills: ${softSkills.join(', ')}`);
  }

  if (content.experience.length > 0) {
    const expLines = content.experience
      .map((exp) => {
        const header = [exp.position, exp.company].filter(Boolean).join(' at ');
        const resp = exp.responsibilities?.trim();
        return [header, resp].filter(Boolean).join(' — ');
      })
      .filter(Boolean);
    if (expLines.length > 0) {
      parts.push(`Experience:\n${expLines.join('\n')}`);
    }
  }

  if (content.projects.length > 0) {
    const projLines = content.projects
      .map((proj) => {
        const tech =
          proj.technologies.length > 0
            ? ` (${proj.technologies.join(', ')})`
            : '';
        return `${proj.name}${tech}: ${proj.description || ''}`.trim();
      })
      .filter(Boolean);
    if (projLines.length > 0) {
      parts.push(`Projects:\n${projLines.join('\n')}`);
    }
  }

  if (content.education.length > 0) {
    const eduLines = content.education
      .map((edu) =>
        [edu.degree, edu.department, edu.institution].filter(Boolean).join(', ')
      )
      .filter(Boolean);
    if (eduLines.length > 0) {
      parts.push(`Education: ${eduLines.join(' | ')}`);
    }
  }

  if (content.certifications.length > 0) {
    const certLines = content.certifications
      .map((c) => [c.name, c.issuer].filter(Boolean).join(' - '))
      .filter(Boolean);
    if (certLines.length > 0) {
      parts.push(`Certifications: ${certLines.join(', ')}`);
    }
  }

  return parts.join('\n').slice(0, 7500).trim();
};

export const extractResumeKeywords = (content: ResumeContent): string[] => {
  const candidates: string[] = [
    ...content.skills.technical,
    ...content.projects.flatMap((p) => p.technologies),
    ...content.experience.map((e) => e.position),
    content.personalInfo.headline || '',
  ];

  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const raw of candidates) {
    const cleaned = raw
      .replace(/\(.*?\)/g, '')
      .trim()
      .toLowerCase();
    if (cleaned.length < 2 || cleaned.length > 40 || seen.has(cleaned)) {
      continue;
    }
    seen.add(cleaned);
    keywords.push(cleaned);
    if (keywords.length >= 20) break;
  }

  return keywords;
};

export const normalizeVector = (values: number[]): number[] => {
  let sumSq = 0;
  for (const v of values) {
    sumSq += v * v;
  }
  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) {
    return values.slice();
  }
  return values.map((v) => v / norm);
};

export const toPgVectorLiteral = (values: number[]): string => {
  if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Expected ${EMBEDDING_DIMENSIONS}-dimensional embedding vector, received ${values?.length ?? 0}`
    );
  }
  for (const v of values) {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new Error('Embedding vector contains non-finite values');
    }
  }
  return `[${values.join(',')}]`;
};

export const isSemanticSearchConfigured = (): boolean => {
  const key = process.env.GEMINI_API_KEY ?? appConfig.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 0);
};

const getQueryCacheKey = (model: string, text: string): string => {
  const hash = crypto
    .createHash('sha256')
    .update(`${model}:${EMBEDDING_DIMENSIONS}:${text.toLowerCase().trim()}`)
    .digest('hex');
  return `emb:q:${hash}`;
};

export const generateEmbedding = async (
  text: string,
  taskType: EmbeddingTaskType = 'RETRIEVAL_DOCUMENT',
  customCacheKey?: string
): Promise<number[] | null> => {
  const apiKey = (process.env.GEMINI_API_KEY ?? appConfig.GEMINI_API_KEY ?? '').trim();
  const trimmed = text.trim();
  if (!apiKey || !trimmed) {
    return null;
  }

  const model = (
    process.env.GEMINI_EMBEDDING_MODEL ??
    appConfig.GEMINI_EMBEDDING_MODEL ??
    'gemini-embedding-001'
  ).trim();

  const cacheKey =
    customCacheKey ||
    (taskType === 'RETRIEVAL_QUERY' ? getQueryCacheKey(model, trimmed) : null);

  if (cacheKey && redisClient.isReady) {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as number[];
        if (Array.isArray(parsed) && parsed.length === EMBEDDING_DIMENSIONS) {
          return parsed;
        }
      }
    } catch {
      // Ignore cache read failures
    }
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:embedContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: `models/${model}`,
        content: {
          parts: [{ text: trimmed.slice(0, 8000) }],
        },
        taskType,
        outputDimensionality: EMBEDDING_DIMENSIONS,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      logger.warn(
        { status: response.status, errorText: errorText.slice(0, 300) },
        'Gemini embedding API returned non-OK status'
      );
      return null;
    }

    const payload = (await response.json()) as {
      embedding?: { values?: number[] };
    };
    const rawValues = payload?.embedding?.values;
    if (
      !Array.isArray(rawValues) ||
      rawValues.length !== EMBEDDING_DIMENSIONS
    ) {
      logger.warn(
        { receivedDims: rawValues?.length ?? 0 },
        'Gemini embedding API returned unexpected dimensions'
      );
      return null;
    }

    const normalized = normalizeVector(rawValues);

    if (cacheKey && redisClient.isReady) {
      try {
        await redisClient.set(cacheKey, JSON.stringify(normalized), {
          EX: 60 * 60 * 24,
        });
      } catch {
        // Ignore cache write failures
      }
    }

    return normalized;
  } catch (err) {
    logger.warn({ err }, 'Failed to generate embedding from Gemini API');
    return null;
  }
};
