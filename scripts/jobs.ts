import { processPendingJobs } from "../src/lib/jobs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const outcome = await processPendingJobs();
  if (outcome.count === 0) {
    console.log("No pending jobs.");
  } else {
    for (const line of outcome.summaries) console.log(line);
    console.log(`Processed ${outcome.count} job${outcome.count === 1 ? "" : "s"}.`);
  }
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Job runner failed";
    console.error(message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
