import { z } from 'zod';
import { appConfig } from '../config/appConfig';
import { redisClient } from '../config/redis';
import { ResumeContent } from '../schemas/resumeSchema';
import {
  buildJobEmbeddingText,
  buildResumeEmbeddingText,
  EmbeddableJobInput,
  stripHtmlToPlainText,
} from './embeddings';
import { logger } from './logger';

export const jobFitExplanationSchema = z.object({
  summary: z.string().trim().min(10).max(800),
  matchedSkills: z.array(z.string().trim().min(1).max(60)).max(15),
  missingSkills: z.array(z.string().trim().min(1).max(60)).max(15),
  improvementTip: z.string().trim().min(10).max(600),
});

export type JobFitExplanation = z.infer<typeof jobFitExplanationSchema> & {
  source: 'ai' | 'heuristic';
  cached: boolean;
};

const KNOWN_SKILL_DICTIONARY = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'Go',
  'C++',
  'C#',
  'PHP',
  'Ruby',
  'Kotlin',
  'Swift',
  'Dart',
  'React',
  'Next.js',
  'Vue',
  'Angular',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'NestJS',
  'Django',
  'Spring Boot',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'SQL',
  'Prisma',
  'Mongoose',
  'GraphQL',
  'REST API',
  'gRPC',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'Terraform',
  'CI/CD',
  'Git',
  'GitHub',
  'BullMQ',
  'Kafka',
  'Socket.IO',
  'Flutter',
  'React Native',
  'Jetpack Compose',
  'Playwright',
  'Cypress',
  'Vitest',
  'Jest',
  'Postman',
  'Figma',
  'Design Systems',
  'PyTorch',
  'TensorFlow',
  'RAG',
  'LLM',
  'pgvector',
  'Pandas',
  'Power BI',
  'Looker',
  'Zustand',
  'React Query',
];

const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const containsSkillToken = (haystack: string, skill: string): boolean => {
  const escaped = escapeRegex(skill.trim());
  if (!escaped) return false;
  const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escaped}($|[^a-zA-Z0-9])`, 'i');
  return pattern.test(haystack);
};

export const buildHeuristicFitExplanation = (
  resumeContent: ResumeContent,
  job: EmbeddableJobInput
): Omit<JobFitExplanation, 'cached'> => {
  const jobPlainText = `${job.position || ''} ${stripHtmlToPlainText(job.description || '')}`;
  const resumePlainText = buildResumeEmbeddingText(resumeContent);

  const candidateSkills = Array.from(
    new Set([
      ...resumeContent.skills.technical,
      ...resumeContent.projects.flatMap((p) => p.technologies),
    ])
  )
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 50);

  const matchedSet = new Map<string, string>();
  for (const skill of candidateSkills) {
    if (containsSkillToken(jobPlainText, skill)) {
      matchedSet.set(skill.toLowerCase(), skill);
    }
  }
  for (const dictSkill of KNOWN_SKILL_DICTIONARY) {
    if (
      containsSkillToken(jobPlainText, dictSkill) &&
      containsSkillToken(resumePlainText, dictSkill)
    ) {
      matchedSet.set(dictSkill.toLowerCase(), dictSkill);
    }
  }

  const missingSkills: string[] = [];
  for (const dictSkill of KNOWN_SKILL_DICTIONARY) {
    if (
      containsSkillToken(jobPlainText, dictSkill) &&
      !matchedSet.has(dictSkill.toLowerCase()) &&
      !containsSkillToken(resumePlainText, dictSkill)
    ) {
      missingSkills.push(dictSkill);
    }
  }

  const matchedSkills = Array.from(matchedSet.values()).slice(0, 12);
  const topMissing = missingSkills.slice(0, 8);

  const summary =
    matchedSkills.length > 0
      ? `Your resume aligns with ${job.position} through relevant skills including ${matchedSkills.slice(0, 4).join(', ')}.`
      : `Your resume shares thematic alignment with ${job.position}, though several specific technical requirements in the posting are not explicitly listed on your resume.`;

  const improvementTip =
    topMissing.length > 0
      ? `Consider highlighting any hands-on experience or projects involving ${topMissing.slice(0, 3).join(', ')}, or address these areas clearly in your profile before applying.`
      : `Highlight measurable outcomes from your most relevant projects and work experience that directly mirror the responsibilities in this ${job.position} role.`;

  return {
    summary,
    matchedSkills,
    missingSkills: topMissing,
    improvementTip,
    source: 'heuristic',
  };
};

type GenerateFitParams = {
  resumeId: string;
  resumeUpdatedAt: Date | string;
  resumeContent: ResumeContent;
  job: EmbeddableJobInput & { id: string; updatedAt: Date | string };
};

export const generateJobFitExplanation = async ({
  resumeId,
  resumeUpdatedAt,
  resumeContent,
  job,
}: GenerateFitParams): Promise<JobFitExplanation> => {
  const resumeTs = new Date(resumeUpdatedAt).toISOString();
  const jobTs = new Date(job.updatedAt).toISOString();
  const cacheKey = `fit:v1:${resumeId}:${resumeTs}:${job.id}:${jobTs}`;

  if (redisClient.isReady) {
    try {
      const cachedRaw = await redisClient.get(cacheKey);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as Omit<
          JobFitExplanation,
          'cached'
        >;
        if (jobFitExplanationSchema.safeParse(parsed).success) {
          return { ...parsed, cached: true };
        }
      }
    } catch {
      // Ignore cache read failures
    }
  }

  const apiKey = (
    process.env.GEMINI_API_KEY ??
    appConfig.GEMINI_API_KEY ??
    ''
  ).trim();

  if (!apiKey) {
    return {
      ...buildHeuristicFitExplanation(resumeContent, job),
      cached: false,
    };
  }

  const model = (
    process.env.GEMINI_FLASH_MODEL ??
    appConfig.GEMINI_FLASH_MODEL ??
    'gemini-3.5-flash-lite'
  ).trim();

  const resumeText = buildResumeEmbeddingText(resumeContent);
  const jobText = buildJobEmbeddingText(job);

  const systemInstruction = [
    'You are a careful, honest career advisor evaluating how a candidate resume fits a specific job posting.',
    'STRICT GROUNDING RULES:',
    '1. Base every claim ONLY on the provided Resume and Job Posting text.',
    '2. NEVER invent skills, degrees, companies, years of experience, or projects not explicitly present in the Resume.',
    '3. Keep summary concise (2-3 sentences), objective, and focused on relevance (do not predict hiring probability).',
    '4. matchedSkills must ONLY include skills/technologies explicitly evidenced in BOTH the Resume and Job Posting.',
    '5. missingSkills must ONLY include relevant requirements explicitly mentioned in the Job Posting that are NOT evidenced in the Resume.',
    '6. improvementTip must be 1-2 practical, concrete suggestions to improve suitability for this specific role.',
    'Return ONLY valid JSON matching the requested schema.',
  ].join('\n');

  const userPrompt = `CANDIDATE RESUME:\n${resumeText}\n\nJOB POSTING:\n${jobText}\n\nReturn JSON with keys: summary (string), matchedSkills (string[]), missingSkills (string[]), improvementTip (string).`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 600,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              summary: { type: 'STRING' },
              matchedSkills: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
              missingSkills: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
              improvementTip: { type: 'STRING' },
            },
            required: [
              'summary',
              'matchedSkills',
              'missingSkills',
              'improvementTip',
            ],
          },
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      logger.warn(
        { status: response.status, errorText: errorText.slice(0, 300) },
        'Gemini Flash fit explanation API returned non-OK status'
      );
      return {
        ...buildHeuristicFitExplanation(resumeContent, job),
        cached: false,
      };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        ...buildHeuristicFitExplanation(resumeContent, job),
        cached: false,
      };
    }

    const parsedJson = JSON.parse(rawText);
    const validated = jobFitExplanationSchema.safeParse(parsedJson);
    if (!validated.success) {
      logger.warn(
        { issues: validated.error.issues },
        'Gemini Flash fit explanation failed Zod validation'
      );
      return {
        ...buildHeuristicFitExplanation(resumeContent, job),
        cached: false,
      };
    }

    const result: Omit<JobFitExplanation, 'cached'> = {
      ...validated.data,
      source: 'ai',
    };

    if (redisClient.isReady) {
      try {
        await redisClient.set(cacheKey, JSON.stringify(result), {
          EX: 60 * 60 * 24,
        });
      } catch {
        // Ignore cache write failures
      }
    }

    return { ...result, cached: false };
  } catch (err) {
    logger.warn({ err }, 'Failed to generate AI job fit explanation');
    return {
      ...buildHeuristicFitExplanation(resumeContent, job),
      cached: false,
    };
  }
};
