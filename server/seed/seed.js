const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Question = require('../models/Question');
const Assessment = require('../models/Assessment');
const LearningTask = require('../models/LearningTask');
const PracticeSession = require('../models/PracticeSession');
const { categorizeScore } = require('../utils/skillHelpers');

const webQuestions = require('./questionsWeb');
const coreQuestions = require('./questionsCore');

const ALL_QUESTIONS = [...webQuestions, ...coreQuestions];

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function buildAssessmentRecord(userId, role, questionDocs, topicCorrectTargets, daysBack) {
  const answers = [];
  const topicMap = new Map();
  let totalCorrect = 0;

  for (const q of questionDocs) {
    const tStat = topicMap.get(q.topic) || { total: 0, correct: 0, targetCorrect: topicCorrectTargets[q.topic] ?? 1 };
    const shouldBeCorrect = tStat.correct < tStat.targetCorrect;

    const selectedOptionIndex = shouldBeCorrect
      ? q.correctOptionIndex
      : (q.correctOptionIndex + 1) % 4;
    const isCorrect = selectedOptionIndex === q.correctOptionIndex;

    if (isCorrect) {
      totalCorrect += 1;
      tStat.correct += 1;
    }
    tStat.total += 1;
    topicMap.set(q.topic, tStat);

    answers.push({
      question: q._id,
      topic: q.topic,
      selectedOptionIndex,
      correctOptionIndex: q.correctOptionIndex,
      isCorrect,
    });
  }

  const topicBreakdown = Array.from(topicMap.entries()).map(([topic, stat]) => {
    const scorePercentage = Math.round((stat.correct / stat.total) * 100);
    return {
      topic,
      totalQuestions: stat.total,
      correctAnswers: stat.correct,
      scorePercentage,
      category: categorizeScore(scorePercentage),
    };
  });

  const totalQuestions = answers.length;
  const scorePercentage = Math.round((totalCorrect / totalQuestions) * 100);
  const createdAt = daysAgo(daysBack);

  return {
    user: userId,
    role,
    topics: Array.from(topicMap.keys()),
    totalQuestions,
    correctAnswers: totalCorrect,
    scorePercentage,
    timeLimitSeconds: totalQuestions * 60,
    timeTakenSeconds: Math.round(totalQuestions * 38),
    answers,
    topicBreakdown,
    status: 'completed',
    createdAt,
    updatedAt: createdAt,
  };
}

async function seedDatabase() {
  try {
    await connectDB();

    console.log(`Seeding ${ALL_QUESTIONS.length} original MCQ questions...`);
    await Question.deleteMany({});
    const insertedQuestions = await Question.insertMany(ALL_QUESTIONS);
    console.log(`Inserted ${insertedQuestions.length} questions.`);

    // Create or reset documented demo account
    const demoEmail = 'demo@skillbridge.dev';
    let demoUser = await User.findOne({ email: demoEmail });

    if (demoUser) {
      await Promise.all([
        Assessment.deleteMany({ user: demoUser._id }),
        LearningTask.deleteMany({ user: demoUser._id }),
        PracticeSession.deleteMany({ user: demoUser._id }),
      ]);
      demoUser.name = 'Aarav Sharma';
      demoUser.password = 'Demo@1234';
      demoUser.targetRole = 'Full Stack Developer';
      demoUser.college = 'National Institute of Technology';
      demoUser.graduationYear = 2026;
      demoUser.bio = 'Final-year CS undergrad preparing for full-stack software developer internships.';
      await demoUser.save();
    } else {
      demoUser = await User.create({
        name: 'Aarav Sharma',
        email: demoEmail,
        password: 'Demo@1234',
        targetRole: 'Full Stack Developer',
        college: 'National Institute of Technology',
        graduationYear: 2026,
        bio: 'Final-year CS undergrad preparing for full-stack software developer internships.',
      });
    }

    // Group inserted questions by topic for realistic demo history
    const byTopic = new Map();
    for (const q of insertedQuestions) {
      if (!byTopic.has(q.topic)) byTopic.set(q.topic, []);
      byTopic.get(q.topic).push(q);
    }

    const pickFromTopics = (topics, perTopic = 3) =>
      topics.flatMap((t) => (byTopic.get(t) || []).slice(0, perTopic));

    // Seed 3 historical assessments showing measurable progression
    const assessment1 = buildAssessmentRecord(
      demoUser._id,
      'Full Stack Developer',
      pickFromTopics(['JavaScript', 'React.js', 'Node.js', 'MongoDB'], 3),
      { JavaScript: 2, 'React.js': 1, 'Node.js': 1, MongoDB: 1 },
      6
    );

    const assessment2 = buildAssessmentRecord(
      demoUser._id,
      'Full Stack Developer',
      pickFromTopics(['Data Structures and Algorithms', 'SQL and DBMS', 'Express.js'], 3),
      { 'Data Structures and Algorithms': 1, 'SQL and DBMS': 2, 'Express.js': 2 },
      3
    );

    const assessment3 = buildAssessmentRecord(
      demoUser._id,
      'Full Stack Developer',
      pickFromTopics(['JavaScript', 'React.js', 'Node.js', 'MongoDB', 'Data Structures and Algorithms'], 3),
      { JavaScript: 3, 'React.js': 2, 'Node.js': 2, MongoDB: 2, 'Data Structures and Algorithms': 1 },
      1
    );

    await Assessment.insertMany([assessment1, assessment2, assessment3]);

    // Seed demo learning roadmap tasks
    await LearningTask.insertMany([
      {
        user: demoUser._id,
        title: 'Strengthen Data Structures and Algorithms (Current: 33%)',
        description: 'Practice sliding window, two-pointer, and hash map problems for 45 minutes daily.',
        topic: 'Data Structures and Algorithms',
        priority: 'High',
        dueDate: daysFromNow(3),
        status: 'In Progress',
        source: 'recommended',
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        user: demoUser._id,
        title: 'Master React.js Hooks & Reconciliation',
        description: 'Review useEffect cleanup patterns, functional state updates, and useMemo optimization.',
        topic: 'React.js',
        priority: 'High',
        dueDate: daysFromNow(5),
        status: 'Pending',
        source: 'recommended',
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        user: demoUser._id,
        title: 'Practice MongoDB Aggregation Pipelines',
        description: 'Build 3 sample queries using $match, $group, and compound indexes.',
        topic: 'MongoDB',
        priority: 'Medium',
        dueDate: daysFromNow(7),
        status: 'Pending',
        source: 'recommended',
        createdAt: daysAgo(3),
        updatedAt: daysAgo(3),
      },
      {
        user: demoUser._id,
        title: 'Review JavaScript Event Loop & Promises',
        description: 'Completed microtask vs macrotask tracing exercises and Promise combinator quiz.',
        topic: 'JavaScript',
        priority: 'Medium',
        dueDate: daysAgo(1),
        status: 'Completed',
        source: 'recommended',
        createdAt: daysAgo(5),
        updatedAt: daysAgo(1),
      },
      {
        user: demoUser._id,
        title: 'Revise SQL Joins & ACID Transactions',
        description: 'Completed SQL normalization and isolation level flashcards.',
        topic: 'SQL and DBMS',
        priority: 'Low',
        dueDate: daysAgo(2),
        status: 'Completed',
        source: 'manual',
        createdAt: daysAgo(6),
        updatedAt: daysAgo(2),
      },
    ]);

    // Seed 2 demo practice sessions
    const jsQuestions = (byTopic.get('JavaScript') || []).slice(0, 4);
    const dsaQuestions = (byTopic.get('Data Structures and Algorithms') || []).slice(0, 4);

    await PracticeSession.insertMany([
      {
        user: demoUser._id,
        topic: 'JavaScript',
        difficulty: 'Medium',
        questionCount: jsQuestions.length,
        correctAnswers: 3,
        scorePercentage: 75,
        timeLimitSeconds: jsQuestions.length * 45,
        timeTakenSeconds: 125,
        answers: jsQuestions.map((q, i) => ({
          question: q._id,
          selectedOptionIndex: i < 3 ? q.correctOptionIndex : (q.correctOptionIndex + 1) % 4,
          correctOptionIndex: q.correctOptionIndex,
          isCorrect: i < 3,
        })),
        createdAt: daysAgo(4),
        updatedAt: daysAgo(4),
      },
      {
        user: demoUser._id,
        topic: 'Data Structures and Algorithms',
        difficulty: 'Easy',
        questionCount: dsaQuestions.length,
        correctAnswers: 2,
        scorePercentage: 50,
        timeLimitSeconds: dsaQuestions.length * 45,
        timeTakenSeconds: 150,
        answers: dsaQuestions.map((q, i) => ({
          question: q._id,
          selectedOptionIndex: i < 2 ? q.correctOptionIndex : (q.correctOptionIndex + 1) % 4,
          correctOptionIndex: q.correctOptionIndex,
          isCorrect: i < 2,
        })),
        createdAt: daysAgo(0),
        updatedAt: daysAgo(0),
      },
    ]);

    console.log('Demo account seeded: demo@skillbridge.dev / Demo@1234');
    console.log('Database seeding complete.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
