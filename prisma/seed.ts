
import "dotenv/config";
import { PrismaClient, PaperStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const user = await prisma.user.upsert({
    where: { email: "dev@researchos.ai" },
    update: {},
    create: {
      email: "dev@researchos.ai",
      name: "Academic Researcher",
    },
  });

  console.log(`👤 Created/Verified User: ${user.email}`);

  const papers = [
    {
      title: "Attention Is All You Need",
      authors: "Vaswani et al.",
      status: PaperStatus.FULLY_READ,
      progress: 100,
      publishedDate: new Date("2017-06-12"),
      abstract: "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks...",
    },
    {
      title: "Large Language Models are Zero-Shot Reasoners",
      authors: "Kojima et al.",
      status: PaperStatus.METHODOLOGY_DONE,
      progress: 45,
      publishedDate: new Date("2022-05-24"),
      abstract: "Pretrained large language models (LLMs) are widely used in many NLP tasks...",
    },
    {
      title: "An Image is Worth 16x16 Words",
      authors: "Dosovitskiy et al.",
      status: PaperStatus.ABSTRACT_READ,
      progress: 0,
      publishedDate: new Date("2020-10-22"),
      abstract: "While the Transformer architecture has become the de-facto standard for natural language processing tasks...",
    },
    {
      title: "Generative Adversarial Nets",
      authors: "Goodfellow et al.",
      status: PaperStatus.ABSTRACT_READ,
      progress: 0,
      publishedDate: new Date("2014-06-10"),
      abstract: "We propose a new framework for estimating generative models via an adversarial process...",
    },
    {
      title: "Deep Residual Learning for Image Recognition",
      authors: "He et al.",
      status: PaperStatus.NOTES_COMPLETED,
      progress: 100,
      publishedDate: new Date("2015-12-10"),
      abstract: "Deeper neural networks are more difficult to train. We present a residual learning framework...",
    },
  ];

  for (const paper of papers) {
    await prisma.paper.create({
      data: {
        ...paper,
        userId: user.id,
      },
    });
  }

  console.log(`✅ Created ${papers.length} papers.`);
}

main()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
