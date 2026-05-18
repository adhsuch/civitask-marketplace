const prisma = require("../src/lib/prisma");

async function main() {
  const categories = [
    "Design",
    "Programming",
    "Writing",
    "Video Editing",
    "Tutoring",
  ];

  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log("Categories seeded");
}

main()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });