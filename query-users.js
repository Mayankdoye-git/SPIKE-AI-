const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("=== DB QUERY START ===");
  try {
    const users = await prisma.user.findMany({
      include: {
        resume: true
      }
    });
    users.forEach(u => {
      console.log(`User ID: ${u.id}`);
      console.log(`Email: ${u.email}`);
      console.log(`Target Role: ${u.targetRole}`);
      console.log(`User Created At: ${u.createdAt}`);
      console.log(`User Updated At: ${u.updatedAt}`);
      console.log(`Has Resume: ${!!u.resume}`);
      if (u.resume) {
        console.log(`Resume ID: ${u.resume.id}`);
        console.log(`Resume Created At: ${u.resume.createdAt}`);
        console.log(`Resume Updated At: ${u.resume.updatedAt}`);
        console.log(`Resume Content Length: ${u.resume.content.length}`);
      }
      console.log("-----------------------");
    });
  } catch (err) {
    console.error("FAILED to query database!");
  } finally {
    await prisma.$disconnect();
  }
}

main();
