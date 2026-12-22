import { describe, it, expect } from 'vitest';
import {
  buildJobEmbeddingText,
  EMBEDDING_DIMENSIONS,
  normalizeVector,
  stripHtmlToPlainText,
  toPgVectorLiteral,
} from '../../utils/embeddings';

describe('embeddings utility (unit)', () => {
  it('strips HTML tags and entities cleanly from rich job descriptions', () => {
    const html =
      '<p>We need a <strong>Node.js &amp; PostgreSQL</strong> engineer.</p><script>alert(1)</script><ul><li>REST APIs</li></ul>';
    expect(stripHtmlToPlainText(html)).toBe(
      'We need a Node.js & PostgreSQL engineer. REST APIs'
    );
  });

  it('builds structured canonical job embedding text', () => {
    const text = buildJobEmbeddingText({
      position: 'Senior Backend Developer',
      company: { name: 'Dhaka Tech' },
      jobType: 'full_time',
      experianceLevel: 'senior',
      jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
      description: '<p>Build scalable microservices with Node.js and Postgres.</p>',
    });

    expect(text).toContain('Job Title: Senior Backend Developer');
    expect(text).toContain('Company: Dhaka Tech');
    expect(text).toContain('Job Type: full-time');
    expect(text).toContain('Experience Level: senior');
    expect(text).toContain('Location: Dhaka, Bangladesh');
    expect(text).toContain('Build scalable microservices with Node.js and Postgres.');
  });

  it('L2-normalizes vectors to unit length', () => {
    const normalized = normalizeVector([3, 4, 0]);
    expect(normalized[0]).toBeCloseTo(0.6, 5);
    expect(normalized[1]).toBeCloseTo(0.8, 5);
    expect(normalized[2]).toBe(0);
  });

  it('formats valid 768-dim vectors as pgvector literals and rejects invalid vectors', () => {
    const vec = new Array(EMBEDDING_DIMENSIONS).fill(0);
    vec[0] = 1;
    const literal = toPgVectorLiteral(vec);
    expect(literal.startsWith('[1,0,')).toBe(true);
    expect(literal.endsWith(']')).toBe(true);

    expect(() => toPgVectorLiteral([1, 2, 3])).toThrow(/Expected 768/);
    const badVec = new Array(EMBEDDING_DIMENSIONS).fill(0);
    badVec[10] = Number.NaN;
    expect(() => toPgVectorLiteral(badVec)).toThrow(/non-finite/);
  });
});
