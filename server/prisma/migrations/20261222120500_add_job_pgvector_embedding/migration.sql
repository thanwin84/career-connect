CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE "Job"
  ADD COLUMN IF NOT EXISTS "embedding" vector(768),
  ADD COLUMN IF NOT EXISTS "embeddingUpdatedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Job_embedding_hnsw_idx"
  ON "Job" USING hnsw ("embedding" vector_cosine_ops);
