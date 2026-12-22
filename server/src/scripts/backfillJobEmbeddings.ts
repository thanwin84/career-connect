import '../config/appConfig';
import { prisma } from '../db/prisma';
import { isSemanticSearchConfigured } from '../utils/embeddings';
import { indexJobEmbedding } from '../service/jobEmbedding.service';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  if (!isSemanticSearchConfigured()) {
    console.error(
      'GEMINI_API_KEY is not configured in server/.env. Aborting backfill.'
    );
    process.exit(1);
  }

  const missingRows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Job" WHERE "embedding" IS NULL ORDER BY "createdAt" DESC
  `;

  console.log(`Found ${missingRows.length} job(s) without embeddings.`);
  if (missingRows.length === 0) {
    await prisma.$disconnect();
    process.exit(0);
  }

  const jobs = await prisma.job.findMany({
    where: { id: { in: missingRows.map((r) => r.id) } },
    include: {
      company: { select: { name: true } },
      jobLocation: { select: { city: true, country: true } },
    },
  });

  let indexed = 0;
  let failed = 0;

  for (const job of jobs) {
    const ok = await indexJobEmbedding(job);
    if (ok) {
      indexed += 1;
      console.log(`[${indexed + failed}/${jobs.length}] Indexed: ${job.position}`);
    } else {
      failed += 1;
      console.warn(`[${indexed + failed}/${jobs.length}] Failed: ${job.position}`);
    }
    // Gentle pacing for Gemini free-tier rate limits
    await sleep(150);
  }

  console.log(`Backfill complete: ${indexed} indexed, ${failed} failed.`);
  await prisma.$disconnect();
  process.exit(0);
}

run().catch(async (err) => {
  console.error('Backfill failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});
