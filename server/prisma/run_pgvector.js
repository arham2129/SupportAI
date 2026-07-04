const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`);
  console.log("pgvector extension: OK");
  
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "DocumentChunk" ADD COLUMN IF NOT EXISTS embedding vector(1536)
  `);
  console.log("Embedding column: OK");
  
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS document_chunk_embedding_idx
    ON "DocumentChunk"
    USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100)
  `);
  console.log("IVFFlat index: OK");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
