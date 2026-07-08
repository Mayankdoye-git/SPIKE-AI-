const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Fetching industry insights from database...");
  try {
    const insights = await prisma.industryInsight.findMany({
      take: 2
    });
    console.log("Insights:", JSON.stringify(insights, null, 2));
  } catch (err) {
    console.error("FAILED to fetch insights!");
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
