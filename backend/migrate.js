const prisma = require('./src/lib/prisma');

async function main() {
  await prisma.$executeRawUnsafe('ALTER TABLE "Task" ADD COLUMN "updatedAt" TIMESTAMP(3);');
  console.log('Column added');
}

main().catch(console.error).finally(() => prisma.$disconnect());
