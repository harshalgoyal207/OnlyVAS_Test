import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Interview Reminders Job...");

  // We are looking for CONFIRMED interviews that have a scheduledAt in the future.
  const now = new Date();
  const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const next1Hour = new Date(now.getTime() + 60 * 60 * 1000);

  // Reminders tracking:
  // 0 = none sent
  // 1 = 24h sent
  // 2 = 1h sent

  // Find 24h reminders (scheduled between now and 24h from now, remindersSent = 0)
  const interviewsFor24h = await prisma.interview.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt: {
        gte: now,
        lte: next24Hours
      },
      remindersSent: 0
    },
    include: {
      application: {
        include: { job: true }
      }
    }
  });

  for (const interview of interviewsFor24h) {
    // Notify both worker and employer/agency
    const workerId = interview.application.workerId;
    const proposerId = interview.proposedById; // Usually the employer

    const message = `Reminder: You have an interview for ${interview.application.job.title} in less than 24 hours.`;

    await prisma.notification.createMany({
      data: [
        { userId: workerId, type: "INTERVIEW_REMINDER_24H", message },
        { userId: proposerId, type: "INTERVIEW_REMINDER_24H", message }
      ]
    });

    await prisma.interview.update({
      where: { id: interview.id },
      data: { remindersSent: 1 }
    });
    console.log(`Sent 24h reminder for interview ${interview.id}`);
  }

  // Find 1h reminders (scheduled between now and 1h from now, remindersSent = 1)
  const interviewsFor1h = await prisma.interview.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt: {
        gte: now,
        lte: next1Hour
      },
      remindersSent: 1
    },
    include: {
      application: {
        include: { job: true }
      }
    }
  });

  for (const interview of interviewsFor1h) {
    const workerId = interview.application.workerId;
    const proposerId = interview.proposedById;

    const message = `Reminder: You have an interview for ${interview.application.job.title} in less than 1 hour!`;

    await prisma.notification.createMany({
      data: [
        { userId: workerId, type: "INTERVIEW_REMINDER_1H", message },
        { userId: proposerId, type: "INTERVIEW_REMINDER_1H", message }
      ]
    });

    await prisma.interview.update({
      where: { id: interview.id },
      data: { remindersSent: 2 }
    });
    console.log(`Sent 1h reminder for interview ${interview.id}`);
  }

  console.log("Interview Reminders Job completed.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
