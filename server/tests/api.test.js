const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('../server');
const connectDB = require('../config/db');
const User = require('../models/User');
const Assessment = require('../models/Assessment');
const LearningTask = require('../models/LearningTask');
const PracticeSession = require('../models/PracticeSession');

let server;
let baseUrl;

async function request(method, route, { body = null, token = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data, headers: res.headers };
}

describe('SkillBridge End-to-End API Integration Tests', () => {
  const suffix = Date.now();
  const userA = {
    name: 'Test Student A',
    email: `test_a_${suffix}@skillbridge.test`,
    password: 'Password123!',
    targetRole: 'Full Stack Developer',
  };
  const userB = {
    name: 'Test Student B',
    email: `test_b_${suffix}@skillbridge.test`,
    password: 'Password123!',
    targetRole: 'Backend Developer',
  };

  let tokenA = '';
  let tokenB = '';
  let userAId = '';
  let userBId = '';
  let createdAssessmentId = '';
  let createdTaskId = '';

  before(async () => {
    await connectDB();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    const ids = [userAId, userBId].filter(Boolean);
    if (ids.length > 0) {
      await Promise.all([
        Assessment.deleteMany({ user: { $in: ids } }),
        LearningTask.deleteMany({ user: { $in: ids } }),
        PracticeSession.deleteMany({ user: { $in: ids } }),
        User.deleteMany({ _id: { $in: ids } }),
      ]);
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  });

  it('rejects unauthenticated requests to protected endpoints', async () => {
    const res = await request('GET', '/dashboard');
    assert.equal(res.status, 401);
    assert.equal(res.data.success, false);
  });

  it('validates registration inputs and prevents duplicate email registration', async () => {
    const badRes = await request('POST', '/auth/register', {
      body: { name: 'X', email: 'not-an-email', password: '123' },
    });
    assert.equal(badRes.status, 400);

    const regA = await request('POST', '/auth/register', { body: userA });
    assert.equal(regA.status, 201);
    assert.equal(regA.data.success, true);
    assert.ok(regA.data.token);
    assert.equal(regA.data.user.password, undefined);
    tokenA = regA.data.token;
    userAId = regA.data.user._id;

    const dupRes = await request('POST', '/auth/register', { body: userA });
    assert.equal(dupRes.status, 409);

    const regB = await request('POST', '/auth/register', { body: userB });
    assert.equal(regB.status, 201);
    tokenB = regB.data.token;
    userBId = regB.data.user._id;
  });

  it('logs in seeded demo user and retrieves /auth/me', async () => {
    const loginRes = await request('POST', '/auth/login', {
      body: { email: userA.email, password: userA.password },
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.data.token);

    const meRes = await request('GET', '/auth/me', { token: tokenA });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.user.email, userA.email);
  });

  it('fetches topics and assessment questions without leaking correct answers', async () => {
    const topicsRes = await request('GET', '/questions/topics', { token: tokenA });
    assert.equal(topicsRes.status, 200);
    assert.ok(topicsRes.data.roles.includes('Full Stack Developer'));
    assert.ok(topicsRes.data.topics.length >= 11);

    const qRes = await request(
      'GET',
      '/questions/assessment?role=Full%20Stack%20Developer&topics=JavaScript,React.js,MongoDB&limit=6',
      { token: tokenA }
    );
    assert.equal(qRes.status, 200);
    assert.equal(qRes.data.questions.length, 6);

    for (const q of qRes.data.questions) {
      assert.equal(q.correctOptionIndex, undefined);
      assert.equal(q.explanation, undefined);
      assert.equal(q.options.length, 4);
    }

    // Submit assessment
    const answers = qRes.data.questions.map((q) => ({
      questionId: q._id,
      selectedOptionIndex: 1,
    }));

    const submitRes = await request('POST', '/assessments/submit', {
      token: tokenA,
      body: {
        role: 'Full Stack Developer',
        topics: ['JavaScript', 'React.js', 'MongoDB'],
        timeLimitSeconds: 360,
        timeTakenSeconds: 120,
        answers,
      },
    });
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.data.assessment.totalQuestions, 6);
    assert.ok(submitRes.data.assessment.topicBreakdown.length >= 1);
    assert.ok(submitRes.data.assessment.review[0].explanation);
    createdAssessmentId = submitRes.data.assessment._id;
  });

  it('enforces user data isolation on assessments and tasks', async () => {
    const ownRes = await request('GET', `/assessments/${createdAssessmentId}`, {
      token: tokenA,
    });
    assert.equal(ownRes.status, 200);

    const otherRes = await request('GET', `/assessments/${createdAssessmentId}`, {
      token: tokenB,
    });
    assert.equal(otherRes.status, 403);
  });

  it('computes skill gap analysis and weighted job readiness', async () => {
    const gapRes = await request('GET', '/skills/analysis', { token: tokenA });
    assert.equal(gapRes.status, 200);
    assert.ok(gapRes.data.skills.length >= 1);

    const readyRes = await request(
      'GET',
      '/skills/readiness?role=Full%20Stack%20Developer',
      { token: tokenA }
    );
    assert.equal(readyRes.status, 200);
    assert.equal(typeof readyRes.data.readinessPercentage, 'number');
    assert.ok(readyRes.data.disclaimer.includes('not a real employer hiring prediction'));
  });

  it('supports learning roadmap CRUD, filtering, and auto-generation', async () => {
    const createRes = await request('POST', '/tasks', {
      token: tokenA,
      body: {
        title: 'Revise React Hooks',
        description: 'Build a custom hook',
        topic: 'React.js',
        priority: 'High',
        status: 'Pending',
      },
    });
    assert.equal(createRes.status, 201);
    createdTaskId = createRes.data.task._id;

    // User B cannot update User A's task
    const forbiddenUpdate = await request('PUT', `/tasks/${createdTaskId}`, {
      token: tokenB,
      body: { status: 'Completed' },
    });
    assert.equal(forbiddenUpdate.status, 403);

    const updateRes = await request('PUT', `/tasks/${createdTaskId}`, {
      token: tokenA,
      body: { status: 'Completed' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.task.status, 'Completed');

    const filterRes = await request('GET', '/tasks?status=Completed&priority=High', {
      token: tokenA,
    });
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.data.tasks.length, 1);

    const delRes = await request('DELETE', `/tasks/${createdTaskId}`, { token: tokenA });
    assert.equal(delRes.status, 200);
  });

  it('runs practice session start, submit, and history without leaking answers', async () => {
    const startRes = await request('POST', '/practice/start', {
      token: tokenA,
      body: { topic: 'JavaScript', difficulty: 'Medium', count: 2 },
    });
    assert.equal(startRes.status, 200);
    assert.equal(startRes.data.questions.length, 2);
    assert.equal(startRes.data.questions[0].correctOptionIndex, undefined);

    const submitRes = await request('POST', '/practice/submit', {
      token: tokenA,
      body: {
        topic: 'JavaScript',
        difficulty: 'Medium',
        timeLimitSeconds: 90,
        timeTakenSeconds: 40,
        answers: startRes.data.questions.map((q) => ({
          questionId: q._id,
          selectedOptionIndex: 1,
        })),
      },
    });
    assert.equal(submitRes.status, 201);
    assert.ok(submitRes.data.result.review[0].explanation);

    const histRes = await request('GET', '/practice/history', { token: tokenA });
    assert.equal(histRes.status, 200);
    assert.equal(histRes.data.sessions.length, 1);
  });

  it('returns dashboard, analytics, and profile endpoints backed by MongoDB', async () => {
    const dashRes = await request('GET', '/dashboard', { token: tokenA });
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.data.summary.totalAssessments, 1);

    const analyticsRes = await request('GET', '/analytics', { token: tokenA });
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsRes.data.assessmentTrend.length, 1);

    const profUpdate = await request('PUT', '/profile', {
      token: tokenA,
      body: { name: 'Updated Student A', targetRole: 'Backend Developer', graduationYear: 2026 },
    });
    assert.equal(profUpdate.status, 200);
    assert.equal(profUpdate.data.user.name, 'Updated Student A');
    assert.equal(profUpdate.data.user.targetRole, 'Backend Developer');
  });
});
