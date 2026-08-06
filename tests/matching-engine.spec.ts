import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { GET as getJobMatches } from '../src/app/api/jobs/[id]/matches/route';
import { GET as getWorkerMatches } from '../src/app/api/workers/me/recommended-jobs/route';
import * as auth from '../src/lib/auth';
import { computeMatchScore } from '../src/lib/matching';

test.describe('Matching Engine', () => {
  let employerId = 'test-emp-match';
  let perfectWorkerId = 'test-work-perfect';
  let partialWorkerId = 'test-work-partial';
  let noMatchWorkerId = 'test-work-nomatch';
  let jobId = '';

  test.beforeAll(async () => {
    // 1. Create Users
    await prisma.user.upsert({
      where: { email: 'emp-match@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'emp-match@test.com', role: 'EMPLOYER', fullName: 'Emp Match' },
    });

    // Perfect Worker: Exact timezone, matching skills, same language, matching career level, overlapping salary
    const perfectUser = await prisma.user.upsert({
      where: { email: 'work-perfect@test.com' },
      update: { id: perfectWorkerId, role: 'WORKER' },
      create: { id: perfectWorkerId, email: 'work-perfect@test.com', role: 'WORKER', fullName: 'Perfect Worker' },
    });

    await prisma.workerProfile.upsert({
      where: { userId: perfectWorkerId },
      update: { timezone: 'EST', careerLevel: 'SENIOR', expectedSalaryMin: 50, expectedSalaryMax: 70 },
      create: { userId: perfectWorkerId, timezone: 'EST', careerLevel: 'SENIOR', expectedSalaryMin: 50, expectedSalaryMax: 70 }
    });
    await prisma.workerSkill.create({ data: { workerId: perfectWorkerId, skillName: 'React' } });
    await prisma.workerLanguage.create({ data: { workerId: perfectWorkerId, language: 'English', proficiency: 'NATIVE' } });

    // Partial Worker: Same timezone (hard filter pass), but no matching skills, different career level
    const partialUser = await prisma.user.upsert({
      where: { email: 'work-partial@test.com' },
      update: { id: partialWorkerId, role: 'WORKER' },
      create: { id: partialWorkerId, email: 'work-partial@test.com', role: 'WORKER', fullName: 'Partial Worker' },
    });
    await prisma.workerProfile.upsert({
      where: { userId: partialWorkerId },
      update: { timezone: 'EST', careerLevel: 'ENTRY', expectedSalaryMin: 10, expectedSalaryMax: 20 },
      create: { userId: partialWorkerId, timezone: 'EST', careerLevel: 'ENTRY', expectedSalaryMin: 10, expectedSalaryMax: 20 }
    });
    await prisma.workerSkill.create({ data: { workerId: partialWorkerId, skillName: 'Python' } });

    // No Match Worker: Different timezone (fails hard filter)
    const noMatchUser = await prisma.user.upsert({
      where: { email: 'work-nomatch@test.com' },
      update: { id: noMatchWorkerId, role: 'WORKER' },
      create: { id: noMatchWorkerId, email: 'work-nomatch@test.com', role: 'WORKER', fullName: 'No Match Worker' },
    });
    await prisma.workerProfile.upsert({
      where: { userId: noMatchWorkerId },
      update: { timezone: 'PST', careerLevel: 'MID', expectedSalaryMin: 40, expectedSalaryMax: 60 },
      create: { userId: noMatchWorkerId, timezone: 'PST', careerLevel: 'MID', expectedSalaryMin: 40, expectedSalaryMax: 60 }
    });

    // 2. Setup Job
    const job = await prisma.job.create({
      data: {
        title: 'React Developer',
        description: 'Need a senior dev',
        salary: '60',
        salaryMin: 50,
        salaryMax: 80,
        role: 'Developer',
        timezone: 'EST',
        employmentType: 'Full-Time',
        experienceLevel: 'SENIOR',
        language: 'English',
        skills: 'React, Node',
        employerId
      }
    });
    jobId = job.id;
  });

  test.afterAll(async () => {
    await prisma.matchScore.deleteMany({ where: { jobId } });
    await prisma.workerSkill.deleteMany({ where: { workerId: { in: [perfectWorkerId, partialWorkerId, noMatchWorkerId] } } });
    await prisma.workerLanguage.deleteMany({ where: { workerId: { in: [perfectWorkerId, partialWorkerId, noMatchWorkerId] } } });
    await prisma.workerProfile.deleteMany({ where: { userId: { in: [perfectWorkerId, partialWorkerId, noMatchWorkerId] } } });
    await prisma.job.deleteMany({ where: { id: jobId } });
    await prisma.user.deleteMany({ where: { id: { in: [employerId, perfectWorkerId, partialWorkerId, noMatchWorkerId] } } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User' });
  }

  test('computeMatchScore formula calculates correctly', async () => {
    const worker = await prisma.user.findUnique({
      where: { id: perfectWorkerId },
      include: { workerProfile: { include: { skills: true, languages: true } } }
    });
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    
    const { score, breakdown } = computeMatchScore(worker, job);
    
    expect(breakdown.skills).toBe(5); // React overlaps
    expect(breakdown.timezone).toBe(20); // Exact match
    expect(breakdown.language).toBe(10); // English matches
    expect(breakdown.experience).toBe(15); // SENIOR == SENIOR
    expect(breakdown.salary).toBe(10); // 50-70 overlaps 50-80
    expect(score).toBe(60);
  });

  test('GET /api/jobs/[id]/matches applies hard filters and ranks correctly', async () => {
    mockUser(employerId, 'EMPLOYER');
    const req = new NextRequest(`http://localhost/api/jobs/${jobId}/matches`);
    const res = await getJobMatches(req, { params: { id: jobId } });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.matches).toBeDefined();
    
    // Hard filter on Timezone = EST should exclude the noMatchWorker (PST)
    const workerIds = data.matches.map((m: any) => m.workerId);
    expect(workerIds).not.toContain(noMatchWorkerId);

    // Should rank perfect worker higher than partial worker
    expect(workerIds[0]).toBe(perfectWorkerId);
    expect(workerIds[1]).toBe(partialWorkerId);
  });

  test('GET /api/workers/me/recommended-jobs ranks jobs for worker', async () => {
    mockUser(perfectWorkerId, 'WORKER');
    const req = new NextRequest(`http://localhost/api/workers/me/recommended-jobs`);
    const res = await getWorkerMatches(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.matches).toBeDefined();
    expect(data.matches.length).toBeGreaterThan(0);
    expect(data.matches[0].jobId).toBe(jobId);
    expect(data.matches[0].score).toBe(60);
  });

  test('Empty state when no jobs pass filters', async () => {
    mockUser(noMatchWorkerId, 'WORKER');
    const req = new NextRequest(`http://localhost/api/workers/me/recommended-jobs`);
    const res = await getWorkerMatches(req);
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.matches).toHaveLength(0);
    expect(data.message).toBeDefined(); // "No jobs available in your timezone right now."
  });
});
