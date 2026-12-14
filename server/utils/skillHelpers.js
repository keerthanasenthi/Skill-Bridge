/**
 * Utility helpers for categorizing topic performance, generating tailored
 * recommendations, and calculating weighted job readiness scores.
 */

const TOPIC_RECOMMENDATIONS = {
  JavaScript: {
    Weak: 'Review closures, promises/async-await, event loop, and array methods, then build 3 small DOM/async exercises.',
    'Needs Improvement': 'Practice asynchronous error handling, hoisting, prototypes, and ES6+ destructuring patterns.',
    Good: 'Deepen mastery of memory management, currying, debouncing, and performance optimization.',
    Strong: 'Excellent JavaScript command. Challenge yourself with Hard-level practice quizzes and polyfill implementations.',
  },
  'React.js': {
    Weak: 'Revisit JSX, component state, props, useEffect dependencies, and controlled forms from scratch.',
    'Needs Improvement': 'Practice custom hooks, lifting state up, React Router patterns, and avoiding stale closures.',
    Good: 'Explore React rendering optimization (useMemo, useCallback), Context patterns, and error boundaries.',
    Strong: 'Strong React proficiency. Focus on architecture, accessibility, and integration testing.',
  },
  'Node.js': {
    Weak: 'Study the Node.js event loop, module system, streams, buffers, and asynchronous file/network I/O.',
    'Needs Improvement': 'Practice building non-blocking APIs, error handling in async flows, and process environment config.',
    Good: 'Explore worker threads, clustering, rate limiting, and production logging practices.',
    Strong: 'Great Node.js foundation. Practice debugging memory leaks and high-concurrency patterns.',
  },
  'Express.js': {
    Weak: 'Learn Express routing, middleware execution order, request/response lifecycle, and centralized error handlers.',
    'Needs Improvement': 'Practice structuring controllers vs services, input validation middleware, and JWT auth guards.',
    Good: 'Refine API versioning, pagination, security headers, and clean REST error conventions.',
    Strong: 'Strong Express.js skills. Focus on modular API design and automated endpoint testing.',
  },
  MongoDB: {
    Weak: 'Review document modeling, CRUD operations, ObjectId references, and Mongoose schema validations.',
    'Needs Improvement': 'Practice compound indexes, aggregation pipelines ($match, $group, $lookup), and query projection.',
    Good: 'Study schema design trade-offs (embedding vs referencing), transactions, and query explain plans.',
    Strong: 'Solid MongoDB skills. Focus on indexing strategies and scaling read/write workloads.',
  },
  'SQL and DBMS': {
    Weak: 'Master SELECT, JOIN types, GROUP BY/HAVING, primary/foreign keys, and basic normalization (1NF–3NF).',
    'Needs Improvement': 'Practice subqueries, ACID properties, transaction isolation levels, and B-tree indexing.',
    Good: 'Work on query optimization, window functions, and deadlock prevention scenarios.',
    Strong: 'Strong DBMS fundamentals. Practice complex analytical SQL queries and schema tuning.',
  },
  'Data Structures and Algorithms': {
    Weak: 'Start with arrays, strings, hash maps, stacks/queues, and Big-O time/space complexity analysis.',
    'Needs Improvement': 'Practice two-pointer, sliding window, binary search, recursion, and linked list problems daily.',
    Good: 'Tackle trees, graphs (BFS/DFS), heaps, and introductory dynamic programming patterns.',
    Strong: 'Impressive DSA readiness. Focus on timed mock problem solving and edge-case verification.',
  },
  OOP: {
    Weak: 'Review the four pillars: encapsulation, abstraction, inheritance, and polymorphism with real examples.',
    'Needs Improvement': 'Practice SOLID principles, composition over inheritance, and interface/abstract class design.',
    Good: 'Explore common design patterns (Factory, Strategy, Singleton, Observer) in real codebases.',
    Strong: 'Strong object-oriented design foundation. Apply clean modeling to system design questions.',
  },
  'Operating Systems': {
    Weak: 'Review processes vs threads, CPU scheduling, deadlocks, and virtual memory paging basics.',
    'Needs Improvement': 'Practice synchronization primitives (mutexes, semaphores), thrashing, and context switching.',
    Good: 'Deepen knowledge of memory allocation, file systems, and concurrency debugging.',
    Strong: 'Solid OS fundamentals. Connect OS concepts to backend server performance.',
  },
  'Computer Networks': {
    Weak: 'Study the OSI/TCP-IP layers, HTTP/HTTPS request-response flow, DNS, and status code semantics.',
    'Needs Improvement': 'Review TCP 3-way handshake, TLS encryption, CORS, cookies, and REST vs WebSockets.',
    Good: 'Explore load balancing, CDN caching, HTTP/2, and network latency diagnostics.',
    Strong: 'Strong networking knowledge. Great asset for debugging full-stack and backend systems.',
  },
  'Software Testing': {
    Weak: 'Learn testing pyramid levels (unit, integration, E2E), equivalence partitioning, and bug report writing.',
    'Needs Improvement': 'Practice writing assertions, mocking dependencies, boundary value analysis, and API testing.',
    Good: 'Explore test automation frameworks, regression suites, and CI pipeline integration.',
    Strong: 'Excellent QA/testing mindset. Focus on edge-case coverage and performance/security testing.',
  },
  Python: {
    Weak: 'Review Python data types (lists, dicts, sets, tuples), list comprehensions, and function scopes.',
    'Needs Improvement': 'Practice decorators, generators, context managers, exception handling, and virtual environments.',
    Good: 'Explore Python internals (GIL, iterators), typing hints, and writing modular packages.',
    Strong: 'Strong Python command. Apply Python fluency to algorithms, APIs, and automated testing.',
  },
};

/**
 * Categorize a percentage score into SkillBridge's 4 performance tiers.
 * 80-100%: Strong
 * 60-79%: Good
 * 40-59%: Needs Improvement
 * Below 40%: Weak
 */
function categorizeScore(scorePercentage) {
  if (scorePercentage >= 80) return 'Strong';
  if (scorePercentage >= 60) return 'Good';
  if (scorePercentage >= 40) return 'Needs Improvement';
  return 'Weak';
}

function getTopicRecommendation(topic, category) {
  const topicMap = TOPIC_RECOMMENDATIONS[topic];
  if (topicMap && topicMap[category]) {
    return topicMap[category];
  }
  if (category === 'Weak') {
    return `Focus on ${topic} core concepts and complete targeted beginner practice quizzes.`;
  }
  if (category === 'Needs Improvement') {
    return `Reinforce intermediate ${topic} patterns with timed practice sessions.`;
  }
  if (category === 'Good') {
    return `Good foundation in ${topic}; tackle Hard questions to reach Strong mastery.`;
  }
  return `Strong proficiency in ${topic}. Maintain sharpness with periodic practice.`;
}

/**
 * Computes normalized weighted job readiness score from latest topic scores.
 * Weights are normalized so custom weight adjustments always sum cleanly to 100%.
 */
function calculateWeightedReadiness(latestTopicScoresMap, weightsConfig) {
  const entries = Object.entries(weightsConfig || {}).filter(([, w]) => Number(w) > 0);
  const totalWeight = entries.reduce((sum, [, w]) => sum + Number(w), 0);

  if (totalWeight <= 0 || entries.length === 0) {
    return {
      readinessPercentage: 0,
      assessedSkillCount: 0,
      totalRoleSkills: 0,
      breakdown: [],
      strongSkills: [],
      improvingSkills: [],
      weakSkills: [],
      unassessedSkills: [],
      recommendations: [],
    };
  }

  let weightedSum = 0;
  let assessedSkillCount = 0;

  const breakdown = [];
  const strongSkills = [];
  const improvingSkills = [];
  const weakSkills = [];
  const unassessedSkills = [];
  const recommendations = [];

  for (const [topic, rawWeight] of entries) {
    const normalizedWeight = (Number(rawWeight) / totalWeight) * 100;
    const latestRecord = latestTopicScoresMap.get(topic);
    const hasScore = Boolean(latestRecord);
    const score = hasScore ? latestRecord.scorePercentage : 0;

    if (hasScore) {
      assessedSkillCount += 1;
    }

    // Unassessed skills contribute 0 toward current readiness so untested areas are transparent
    const contribution = (score * normalizedWeight) / 100;
    weightedSum += contribution;

    const category = hasScore ? categorizeScore(score) : 'Not Assessed';
    const item = {
      topic,
      weight: Math.round(normalizedWeight * 10) / 10,
      rawWeight: Number(rawWeight),
      scorePercentage: hasScore ? score : null,
      contribution: Math.round(contribution * 10) / 10,
      category,
      assessedAt: hasScore ? latestRecord.assessedAt : null,
    };

    breakdown.push(item);

    if (!hasScore) {
      unassessedSkills.push(topic);
      recommendations.push({
        topic,
        priority: 'High',
        reason: `No assessment recorded yet (${Math.round(normalizedWeight)}% role weight).`,
        action: `Take an assessment covering ${topic} to measure your baseline proficiency.`,
      });
    } else if (category === 'Strong') {
      strongSkills.push(item);
    } else if (category === 'Good') {
      strongSkills.push(item);
    } else if (category === 'Needs Improvement') {
      improvingSkills.push(item);
      recommendations.push({
        topic,
        priority: normalizedWeight >= 20 ? 'High' : 'Medium',
        reason: `Currently at ${score}% (${category}) with ${Math.round(normalizedWeight)}% role weight.`,
        action: getTopicRecommendation(topic, category),
      });
    } else {
      weakSkills.push(item);
      recommendations.push({
        topic,
        priority: 'High',
        reason: `Weak score of ${score}% on a skill weighted ${Math.round(normalizedWeight)}% for this role.`,
        action: getTopicRecommendation(topic, category),
      });
    }
  }

  return {
    readinessPercentage: Math.round(weightedSum),
    assessedSkillCount,
    totalRoleSkills: entries.length,
    breakdown,
    strongSkills,
    improvingSkills,
    weakSkills,
    unassessedSkills,
    recommendations,
  };
}

module.exports = {
  categorizeScore,
  getTopicRecommendation,
  calculateWeightedReadiness,
};
