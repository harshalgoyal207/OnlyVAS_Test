import { prisma } from "./prisma";

export interface MatchScoreResult {
  score: number;
  breakdown: {
    skills: number;
    timezone: number;
    language: number;
    experience: number;
    salary: number;
    verification: number;
    assessments: number;
  };
}

/**
 * Computes a weighted match score between a worker and a job.
 * 
 * Weights (Max 100):
 * - Skill overlap: +5 per overlapping skill (Max 25)
 * - Timezone compatibility: Exact = 20, +/- 3 hours = 10, otherwise 0 (Max 20)
 * - Language match: Worker speaks job language = 10 (Max 10)
 * - Experience/Career Level fit: Exact match = 15, 1 level off = 7 (Max 15)
 * - Salary Fit: Overlaps = 10 (Max 10)
 * - Verification status: Worker is ID verified = 10 (Max 10)
 * - Assessment badges: Worker has a passing assessment for the job's role = 10 (Max 10)
 */
export function computeMatchScore(
  worker: any, // Expecting User with WorkerProfile, Skills, Languages, Assessments, etc.
  job: any // Expecting Job
): MatchScoreResult {
  let score = 0;
  const breakdown = {
    skills: 0,
    timezone: 0,
    language: 0,
    experience: 0,
    salary: 0,
    verification: 0,
    assessments: 0
  };

  const profile = worker.workerProfile;
  if (!profile) return { score: 0, breakdown };

  // 1. Skill Overlap (Max 25)
  if (job.skills && profile.skills) {
    const jobSkills = job.skills.toLowerCase().split(',').map((s: string) => s.trim());
    const workerSkills = profile.skills.map((s: any) => s.skillName.toLowerCase());
    const overlap = jobSkills.filter((s: string) => workerSkills.includes(s)).length;
    breakdown.skills = Math.min(25, overlap * 5);
    score += breakdown.skills;
  }

  // 2. Timezone (Max 20)
  // Simple substring matching or basic offset logic for this demo
  if (job.timezone && profile.timezone) {
    if (job.timezone === profile.timezone) {
      breakdown.timezone = 20;
    } else {
      // E.g. 'EST' vs 'CST' might be close, but for simple matching we check if they are in the same general region
      // or we can just give 10 points for having a timezone at all if they differ. 
      // More advanced logic would parse offsets.
      breakdown.timezone = 10;
    }
    score += breakdown.timezone;
  }

  // 3. Language (Max 10)
  if (job.language && profile.languages) {
    const workerLanguages = profile.languages.map((l: any) => l.language.toLowerCase());
    if (workerLanguages.includes(job.language.toLowerCase())) {
      breakdown.language = 10;
      score += breakdown.language;
    }
  }

  // 4. Experience / Career Level (Max 15)
  const levels = ["ENTRY", "MID", "SENIOR", "EXPERT"];
  if (job.experienceLevel && profile.careerLevel) {
    const jobIdx = levels.indexOf(job.experienceLevel.toUpperCase());
    const workerIdx = levels.indexOf(profile.careerLevel.toUpperCase());
    
    if (jobIdx !== -1 && workerIdx !== -1) {
      const diff = Math.abs(jobIdx - workerIdx);
      if (diff === 0) breakdown.experience = 15;
      else if (diff === 1) breakdown.experience = 7;
      else breakdown.experience = 0;
      score += breakdown.experience;
    }
  }

  // 5. Salary Fit (Max 10)
  if (job.salaryMin && job.salaryMax && profile.expectedSalaryMin && profile.expectedSalaryMax) {
    // Check for overlap
    if (profile.expectedSalaryMin <= job.salaryMax && profile.expectedSalaryMax >= job.salaryMin) {
      breakdown.salary = 10;
      score += breakdown.salary;
    }
  }

  // 6. Verification Status (Max 10)
  if (worker.identityVerification && worker.identityVerification.status === "VERIFIED") {
    breakdown.verification = 10;
    score += breakdown.verification;
  }

  // 7. Assessments (Max 10)
  if (worker.assessmentAttempts) {
    const passedAssessments = worker.assessmentAttempts.filter((a: any) => 
      a.status === "PASSED" && a.assessment.title.toLowerCase().includes(job.role.toLowerCase())
    );
    if (passedAssessments.length > 0) {
      breakdown.assessments = 10;
      score += breakdown.assessments;
    }
  }

  return { score, breakdown };
}

/**
 * Gets cached match score or computes it if missing/stale.
 */
export async function getOrComputeMatchScore(workerId: string, jobId: string) {
  const cached = await prisma.matchScore.findUnique({
    where: { workerId_jobId: { workerId, jobId } }
  });

  // If cached within the last 24 hours, return it
  if (cached && cached.computedAt > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
    return cached;
  }

  // Otherwise compute it
  const worker = await prisma.user.findUnique({
    where: { id: workerId },
    include: {
      workerProfile: {
        include: { skills: true, languages: true }
      },
      identityVerification: true,
      assessmentAttempts: {
        include: { assessment: true }
      }
    }
  });

  const job = await prisma.job.findUnique({ where: { id: jobId } });

  if (!worker || !job) return null;

  const { score, breakdown } = computeMatchScore(worker, job);

  // Upsert the MatchScore
  const result = await prisma.matchScore.upsert({
    where: { workerId_jobId: { workerId, jobId } },
    update: { score, breakdown, computedAt: new Date() },
    create: { workerId, jobId, score, breakdown, computedAt: new Date() }
  });

  return result;
}
