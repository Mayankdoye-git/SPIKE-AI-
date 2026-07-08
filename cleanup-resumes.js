// Run this ONE TIME to clean up cross-user contaminated resumes
// This deletes resumes for users who got the wrong resume due to the localStorage bug.
// SAFE: Only deletes resumes where the content starts with "# Mayank Doye"
// but the user is NOT mayankdoye04@gmail.com (the actual Mayank Doye account)

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("=== Resume Cleanup Script ===");

  // The legitimate Mayank Doye account email
  const REAL_MAYANK_EMAIL = "mayankdoye04@gmail.com";

  // Find all users with resumes
  const users = await prisma.user.findMany({
    include: { resume: true }
  });

  const contaminated = users.filter(u =>
    u.resume &&
    u.email !== REAL_MAYANK_EMAIL &&
    u.resume.content.includes("# Mayank Doye")
  );

  console.log(`\nFound ${contaminated.length} contaminated resume(s):`);
  contaminated.forEach(u => {
    console.log(`  - User: ${u.email} (Resume ID: ${u.resume.id})`);
  });

  if (contaminated.length === 0) {
    console.log("Nothing to clean up.");
    await prisma.$disconnect();
    return;
  }

  const resumeIdsToDelete = contaminated.map(u => u.resume.id);

  const deleted = await prisma.resume.deleteMany({
    where: { id: { in: resumeIdsToDelete } }
  });

  console.log(`\n✅ Deleted ${deleted.count} contaminated resume(s).`);
  console.log("Resume data is now clean.");

  await prisma.$disconnect();
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
