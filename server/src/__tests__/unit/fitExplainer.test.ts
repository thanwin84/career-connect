import { describe, it, expect } from 'vitest';
import { resumeContentSchema } from '../../schemas/resumeSchema';
import {
  buildHeuristicFitExplanation,
  jobFitExplanationSchema,
} from '../../utils/fitExplainer';

describe('fitExplainer (unit)', () => {
  it('identifies matched and missing skills deterministically without inventing experience', () => {
    const resume = resumeContentSchema.parse({
      personalInfo: { fullName: 'Nadia Islam', headline: 'Full Stack Developer' },
      summary: {
        heading: 'Summary',
        text: 'Backend-focused engineer building REST APIs with Node.js and PostgreSQL.',
      },
      skills: {
        technical: ['Node.js', 'TypeScript', 'PostgreSQL', 'React'],
        soft: ['Communication'],
      },
      projects: [
        {
          id: 'p1',
          name: 'Career Connect',
          technologies: ['Next.js', 'Redis'],
          description: 'Built a job portal with caching.',
        },
      ],
    });

    const result = buildHeuristicFitExplanation(resume, {
      position: 'Senior Node.js & PostgreSQL Backend Engineer',
      description:
        '<p>Build payment APIs using Node.js, TypeScript, PostgreSQL, Redis, Docker, and Kubernetes.</p>',
      company: { name: 'Apex FinTech BD' },
    });

    expect(jobFitExplanationSchema.safeParse(result).success).toBe(true);
    expect(result.source).toBe('heuristic');
    expect(result.matchedSkills).toEqual(
      expect.arrayContaining(['Node.js', 'TypeScript', 'PostgreSQL', 'Redis'])
    );
    expect(result.missingSkills).toEqual(
      expect.arrayContaining(['Docker', 'Kubernetes'])
    );
    expect(result.matchedSkills).not.toContain('Kubernetes');
    expect(result.summary).toContain('Senior Node.js & PostgreSQL Backend Engineer');
    expect(result.improvementTip).toContain('Docker');
  });
});
