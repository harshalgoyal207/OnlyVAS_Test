import { prisma } from "./prisma";

// Exact career level thresholds:
// JUNIOR: 1 completed job, avg rating >= 4.0
// MID: 5 completed jobs, avg rating >= 4.5, 1+ badge
// SENIOR: 15 completed jobs, avg rating >= 4.8, 2+ badges
// EXPERT: 30 completed jobs, avg rating >= 4.9, 3+ badges
export async function recalculateCareerLevel(workerId: string) {
  const rep = await prisma.workerReputation.findUnique({
    where: { workerId }
  });

  if (!rep) return;

  const badges = await prisma.workerBadge.count({
    where: { userId: workerId }
  });

  let newLevel = "NEW";
  
  if (rep.completedJobs >= 30 && rep.avgRating >= 4.9 && badges >= 3) {
    newLevel = "EXPERT";
  } else if (rep.completedJobs >= 15 && rep.avgRating >= 4.8 && badges >= 2) {
    newLevel = "SENIOR";
  } else if (rep.completedJobs >= 5 && rep.avgRating >= 4.5 && badges >= 1) {
    newLevel = "MID";
  } else if (rep.completedJobs >= 1 && rep.avgRating >= 4.0) {
    newLevel = "JUNIOR";
  }

  if (rep.careerLevel !== newLevel) {
    // Write a Milestone
    await prisma.careerMilestone.create({
      data: {
        workerId,
        type: "LeveledUp",
        description: `Leveled up to ${newLevel}`
      }
    });

    // Send a Notification
    await prisma.notification.create({
      data: {
        userId: workerId,
        type: "General",
        title: "Career Level Up!",
        body: `Congratulations! You have reached ${newLevel} level. Keep up the great work!`,
        readAt: null
      }
    });

    // Update reputation row
    await prisma.workerReputation.update({
      where: { id: rep.id },
      data: { careerLevel: newLevel }
    });
  }
}
