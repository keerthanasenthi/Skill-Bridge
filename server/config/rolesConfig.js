/**
 * Career role definitions, relevant technical topics, and default
 * skill weightages used for assessments and job readiness estimation.
 */

const CAREER_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Software Tester / QA Engineer',
];

const ALL_TOPICS = [
  'JavaScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'SQL and DBMS',
  'Data Structures and Algorithms',
  'OOP',
  'Operating Systems',
  'Computer Networks',
  'Software Testing',
  'Python',
];

const ROLE_CONFIG = {
  'Full Stack Developer': {
    description:
      'End-to-end web development covering modern React UIs, Node/Express APIs, databases, and core CS fundamentals.',
    topics: [
      'JavaScript',
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'SQL and DBMS',
      'Data Structures and Algorithms',
    ],
    defaultWeights: {
      'React.js': 25,
      JavaScript: 20,
      'Node.js': 20,
      MongoDB: 15,
      'Data Structures and Algorithms': 10,
      'SQL and DBMS': 10,
    },
  },
  'Frontend Developer': {
    description:
      'Client-side architecture, interactive React components, modern JavaScript, algorithmic problem solving, and UI testing.',
    topics: [
      'JavaScript',
      'React.js',
      'Data Structures and Algorithms',
      'Software Testing',
      'Computer Networks',
    ],
    defaultWeights: {
      JavaScript: 35,
      'React.js': 35,
      'Data Structures and Algorithms': 15,
      'Software Testing': 15,
    },
  },
  'Backend Developer': {
    description:
      'Scalable REST APIs, database modeling, authentication, operating systems, and networking fundamentals.',
    topics: [
      'Node.js',
      'Express.js',
      'MongoDB',
      'SQL and DBMS',
      'Operating Systems',
      'Computer Networks',
      'Data Structures and Algorithms',
    ],
    defaultWeights: {
      'Node.js': 25,
      'Express.js': 20,
      MongoDB: 20,
      'SQL and DBMS': 20,
      'Operating Systems': 10,
      'Computer Networks': 5,
    },
  },
  'Python Developer': {
    description:
      'Python programming, object-oriented design, data structures, relational databases, and system fundamentals.',
    topics: [
      'Python',
      'Data Structures and Algorithms',
      'OOP',
      'SQL and DBMS',
      'Operating Systems',
    ],
    defaultWeights: {
      Python: 30,
      'Data Structures and Algorithms': 25,
      OOP: 20,
      'SQL and DBMS': 15,
      'Operating Systems': 10,
    },
  },
  'Software Tester / QA Engineer': {
    description:
      'Manual and automated software testing strategies, SQL verification, scripting, and web networking.',
    topics: [
      'Software Testing',
      'SQL and DBMS',
      'JavaScript',
      'Python',
      'Computer Networks',
      'OOP',
    ],
    defaultWeights: {
      'Software Testing': 40,
      'SQL and DBMS': 20,
      JavaScript: 15,
      Python: 15,
      'Computer Networks': 10,
    },
  },
};

module.exports = {
  CAREER_ROLES,
  ALL_TOPICS,
  ROLE_CONFIG,
};
