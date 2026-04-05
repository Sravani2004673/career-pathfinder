import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import {
  BookOpen,
  GraduationCap,
  ChartSpline,
  Download,
  Home,
  LayoutDashboard,
  LogOut,
  PlayCircle,
  UserRound,
  Briefcase,
  TrendingUp,
  TrendingDown,
  Minus,
  Bookmark,
  Trash2,
  MapPin,
  BadgeDollarSign
} from 'lucide-react';

const TIMER_SECONDS = 30;

const QUESTIONS = [
  {
    id: 1,
    category: 'Aptitude',
    text: 'I enjoy solving logic-heavy problems.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 4, technical: 2 } },
      { label: 'Agree', w: { analytical: 3, technical: 1 } },
      { label: 'Neutral', w: { analytical: 2, technical: 0 } },
      { label: 'Disagree', w: { analytical: 0, technical: 0 } },
    ],
  },
  {
    id: 2,
    category: 'Psychometric',
    text: 'I like creating visual ideas and storytelling.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, social: 1 } },
      { label: 'Agree', w: { creative: 3, social: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 3,
    category: 'Psychometric',
    text: 'I prefer working with teams and leading discussions.',
    options: [
      { label: 'Strongly Agree', w: { social: 4 } },
      { label: 'Agree', w: { social: 3 } },
      { label: 'Neutral', w: { social: 2 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 4,
    category: 'Reasoning',
    text: 'I enjoy coding systems or automating tasks.',
    options: [
      { label: 'Strongly Agree', w: { technical: 4, analytical: 2 } },
      { label: 'Agree', w: { technical: 3, analytical: 1 } },
      { label: 'Neutral', w: { technical: 2 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 5,
    category: 'Aptitude',
    text: 'I quickly adapt and learn new tools.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 1, creative: 1, social: 1, technical: 1 } },
      { label: 'Agree', w: { analytical: 1, creative: 1, technical: 1 } },
      { label: 'Neutral', w: { analytical: 1, technical: 1 } },
      { label: 'Disagree', w: {} },
    ],
  },
  {
    id: 6,
    category: 'Aptitude',
    text: 'I can quickly estimate answers without a calculator.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 4, technical: 1 } },
      { label: 'Agree', w: { analytical: 3, technical: 1 } },
      { label: 'Neutral', w: { analytical: 2 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 10,
    category: 'Aptitude',
    text: 'In a live sales dashboard, if conversion rises from 20% to 25%, what is the percentage increase?',
    options: [
      { label: '25% increase', w: { analytical: 4, technical: 1 } },
      { label: '5% increase', w: { analytical: 1 } },
      { label: '10% increase', w: { analytical: 2 } },
      { label: '20% increase', w: { analytical: 3 } },
    ],
  },
  {
    id: 11,
    category: 'Aptitude',
    text: 'A task takes 6 hours for 1 person. In real-time support, how long for 3 equally skilled people?',
    options: [
      { label: '2 hours', w: { analytical: 4, technical: 1 } },
      { label: '3 hours', w: { analytical: 2 } },
      { label: '6 hours', w: { analytical: 0 } },
      { label: '1 hour', w: { analytical: 3 } },
    ],
  },
  {
    id: 7,
    category: 'Reasoning',
    text: 'I enjoy identifying patterns in sequences and puzzles.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, technical: 2 } },
      { label: 'Agree', w: { analytical: 2, technical: 2 } },
      { label: 'Neutral', w: { analytical: 1, technical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 12,
    category: 'Reasoning',
    text: 'If all interns are learners and some learners are mentors, which statement is always true?',
    options: [
      { label: 'Some interns are mentors', w: { analytical: 1, technical: 1 } },
      { label: 'All mentors are interns', w: { analytical: 0 } },
      { label: 'All interns are learners', w: { analytical: 4, technical: 1 } },
      { label: 'No learners are interns', w: { analytical: 0 } },
    ],
  },
  {
    id: 13,
    category: 'Reasoning',
    text: 'A service latency graph spikes every 15 minutes. What is your first logical action?',
    options: [
      { label: 'Check scheduled jobs and cron timings', w: { analytical: 4, technical: 3 } },
      { label: 'Redesign entire system immediately', w: { analytical: 0 } },
      { label: 'Ignore because it may self-resolve', w: { analytical: 0 } },
      { label: 'Change UI colors for visibility', w: { analytical: 1 } },
    ],
  },
  {
    id: 8,
    category: 'Psychometric',
    text: 'I stay calm and organized under pressure.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, analytical: 1 } },
      { label: 'Agree', w: { social: 2, analytical: 1 } },
      { label: 'Neutral', w: { social: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 14,
    category: 'Psychometric',
    text: 'During a tight deadline, two teammates disagree strongly in a meeting. You:',
    options: [
      { label: 'Mediate, clarify goals, and assign next actions', w: { social: 4, analytical: 1 } },
      { label: 'Take one side and end discussion quickly', w: { social: 1 } },
      { label: 'Stay silent and avoid involvement', w: { social: 0 } },
      { label: 'Escalate immediately without context', w: { social: 1 } },
    ],
  },
  {
    id: 15,
    category: 'Psychometric',
    text: 'You receive critical feedback from a manager in real time. Your typical response is to:',
    options: [
      { label: 'Listen, ask specifics, and apply improvements', w: { social: 4, analytical: 1 } },
      { label: 'Defend every decision immediately', w: { social: 1 } },
      { label: 'Ignore feedback if it feels harsh', w: { social: 0 } },
      { label: 'Wait for someone else to resolve it', w: { social: 0 } },
    ],
  },
  {
    id: 9,
    category: 'Reasoning',
    text: 'I prefer breaking big problems into smaller logical steps.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, technical: 2 } },
      { label: 'Agree', w: { analytical: 2, technical: 1 } },
      { label: 'Neutral', w: { analytical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 16,
    category: 'Technical',
    text: 'I enjoy debugging code and fixing system errors.',
    options: [
      { label: 'Strongly Agree', w: { technical: 4, analytical: 2 } },
      { label: 'Agree', w: { technical: 3, analytical: 1 } },
      { label: 'Neutral', w: { technical: 2 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 17,
    category: 'Business',
    text: 'I like analyzing market trends and making investment decisions.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, social: 1 } },
      { label: 'Agree', w: { analytical: 2, social: 1 } },
      { label: 'Neutral', w: { analytical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 18,
    category: 'Creative',
    text: 'I enjoy designing user interfaces and user experiences.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, technical: 1 } },
      { label: 'Agree', w: { creative: 3, technical: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 19,
    category: 'Healthcare',
    text: 'I am interested in understanding how the human body works and medical treatments.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, social: 2 } },
      { label: 'Agree', w: { analytical: 2, social: 1 } },
      { label: 'Neutral', w: { analytical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 20,
    category: 'Education',
    text: 'I enjoy teaching others and helping them learn new concepts.',
    options: [
      { label: 'Strongly Agree', w: { social: 4, creative: 1 } },
      { label: 'Agree', w: { social: 3, creative: 1 } },
      { label: 'Neutral', w: { social: 2 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 21,
    category: 'Technical',
    text: 'I prefer working with hardware, circuits, and physical systems.',
    options: [
      { label: 'Strongly Agree', w: { technical: 4, analytical: 2 } },
      { label: 'Agree', w: { technical: 3, analytical: 1 } },
      { label: 'Neutral', w: { technical: 2 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 22,
    category: 'Business',
    text: 'I like managing projects, budgets, and coordinating teams.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, analytical: 2 } },
      { label: 'Agree', w: { social: 2, analytical: 2 } },
      { label: 'Neutral', w: { social: 1, analytical: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 23,
    category: 'Creative',
    text: 'I enjoy writing stories, articles, or creating content.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, social: 1 } },
      { label: 'Agree', w: { creative: 3, social: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 24,
    category: 'Science',
    text: 'I am fascinated by research, experiments, and scientific discovery.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 4, technical: 2 } },
      { label: 'Agree', w: { analytical: 3, technical: 1 } },
      { label: 'Neutral', w: { analytical: 2 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 25,
    category: 'Technical',
    text: 'I enjoy working with data, statistics, and machine learning.',
    options: [
      { label: 'Strongly Agree', w: { technical: 3, analytical: 3 } },
      { label: 'Agree', w: { technical: 2, analytical: 2 } },
      { label: 'Neutral', w: { technical: 1, analytical: 1 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 26,
    category: 'Business',
    text: 'I like negotiating deals and building professional relationships.',
    options: [
      { label: 'Strongly Agree', w: { social: 4, analytical: 1 } },
      { label: 'Agree', w: { social: 3, analytical: 1 } },
      { label: 'Neutral', w: { social: 2 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 27,
    category: 'Creative',
    text: 'I enjoy creating visual art, graphics, or multimedia content.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, technical: 1 } },
      { label: 'Agree', w: { creative: 3, technical: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 28,
    category: 'Healthcare',
    text: 'I want to help people overcome mental health challenges.',
    options: [
      { label: 'Strongly Agree', w: { social: 4, analytical: 1 } },
      { label: 'Agree', w: { social: 3, analytical: 1 } },
      { label: 'Neutral', w: { social: 2 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 29,
    category: 'Education',
    text: 'I like researching and presenting information to large groups.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, analytical: 2 } },
      { label: 'Agree', w: { social: 2, analytical: 2 } },
      { label: 'Neutral', w: { social: 1, analytical: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 30,
    category: 'Technical',
    text: 'I prefer working with cybersecurity and protecting digital systems.',
    options: [
      { label: 'Strongly Agree', w: { technical: 4, analytical: 3 } },
      { label: 'Agree', w: { technical: 3, analytical: 2 } },
      { label: 'Neutral', w: { technical: 2, analytical: 1 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 31,
    category: 'Business',
    text: 'I enjoy starting new ventures and taking calculated risks.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, social: 2 } },
      { label: 'Agree', w: { analytical: 2, social: 2 } },
      { label: 'Neutral', w: { analytical: 1, social: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 32,
    category: 'Creative',
    text: 'I like composing music, writing poetry, or creating performances.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, social: 1 } },
      { label: 'Agree', w: { creative: 3, social: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 33,
    category: 'Science',
    text: 'I am interested in environmental issues and sustainability.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, social: 2 } },
      { label: 'Agree', w: { analytical: 2, social: 1 } },
      { label: 'Neutral', w: { analytical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 34,
    category: 'Healthcare',
    text: 'I want to work in emergency response and crisis management.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, analytical: 2 } },
      { label: 'Agree', w: { social: 2, analytical: 2 } },
      { label: 'Neutral', w: { social: 1, analytical: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 35,
    category: 'Technical',
    text: 'I enjoy building and maintaining networks and infrastructure.',
    options: [
      { label: 'Strongly Agree', w: { technical: 4, analytical: 2 } },
      { label: 'Agree', w: { technical: 3, analytical: 1 } },
      { label: 'Neutral', w: { technical: 2 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 36,
    category: 'Business',
    text: 'I like analyzing financial data and creating budgets.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 4, technical: 1 } },
      { label: 'Agree', w: { analytical: 3, technical: 1 } },
      { label: 'Neutral', w: { analytical: 2 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 37,
    category: 'Creative',
    text: 'I enjoy photography, videography, or visual storytelling.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, technical: 1 } },
      { label: 'Agree', w: { creative: 3, technical: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 38,
    category: 'Science',
    text: 'I am fascinated by space, astronomy, and physics.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 4, technical: 2 } },
      { label: 'Agree', w: { analytical: 3, technical: 1 } },
      { label: 'Neutral', w: { analytical: 2 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 39,
    category: 'Education',
    text: 'I want to develop educational technology and learning platforms.',
    options: [
      { label: 'Strongly Agree', w: { technical: 3, social: 2, creative: 1 } },
      { label: 'Agree', w: { technical: 2, social: 2, creative: 1 } },
      { label: 'Neutral', w: { technical: 1, social: 1 } },
      { label: 'Disagree', w: { technical: 0 } },
    ],
  },
  {
    id: 40,
    category: 'Technical',
    text: 'I prefer working remotely and managing distributed teams.',
    options: [
      { label: 'Strongly Agree', w: { technical: 2, social: 2 } },
      { label: 'Agree', w: { technical: 1, social: 2 } },
      { label: 'Neutral', w: { technical: 1, social: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 41,
    category: 'Business',
    text: 'I enjoy marketing products and understanding consumer behavior.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, creative: 2 } },
      { label: 'Agree', w: { social: 2, creative: 2 } },
      { label: 'Neutral', w: { social: 1, creative: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 42,
    category: 'Creative',
    text: 'I like designing fashion, products, or physical objects.',
    options: [
      { label: 'Strongly Agree', w: { creative: 4, technical: 1 } },
      { label: 'Agree', w: { creative: 3, technical: 1 } },
      { label: 'Neutral', w: { creative: 2 } },
      { label: 'Disagree', w: { creative: 0 } },
    ],
  },
  {
    id: 43,
    category: 'Healthcare',
    text: 'I am interested in nutrition, diet, and preventive healthcare.',
    options: [
      { label: 'Strongly Agree', w: { social: 3, analytical: 2 } },
      { label: 'Agree', w: { social: 2, analytical: 2 } },
      { label: 'Neutral', w: { social: 1, analytical: 1 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
  {
    id: 44,
    category: 'Science',
    text: 'I enjoy laboratory work and conducting experiments.',
    options: [
      { label: 'Strongly Agree', w: { analytical: 3, technical: 3 } },
      { label: 'Agree', w: { analytical: 2, technical: 2 } },
      { label: 'Neutral', w: { analytical: 1, technical: 1 } },
      { label: 'Disagree', w: { analytical: 0 } },
    ],
  },
  {
    id: 45,
    category: 'Education',
    text: 'I want to work with children and youth development.',
    options: [
      { label: 'Strongly Agree', w: { social: 4, creative: 1 } },
      { label: 'Agree', w: { social: 3, creative: 1 } },
      { label: 'Neutral', w: { social: 2 } },
      { label: 'Disagree', w: { social: 0 } },
    ],
  },
];

const CAREERS = [
  {
    id: 'software',
    title: 'Software Engineer',
    focus: 'Build scalable products',
    salary: '$95,000 - $165,000 / year',
  },
  {
    id: 'data',
    title: 'Data Analyst',
    focus: 'Turn data into decisions',
    salary: '$70,000 - $120,000 / year',
  },
  {
    id: 'product',
    title: 'Product Manager',
    focus: 'Lead product direction',
    salary: '$100,000 - $180,000 / year',
  },
  {
    id: 'designer',
    title: 'UI/UX Designer',
    focus: 'Design user experiences',
    salary: '$80,000 - $140,000 / year',
  },
];

const MARKET_JOBS = [
  { id: 1, title: 'Data Engineer', company: 'Google', salary: '$120k - $160k', location: 'Remote', trend: 'Up' },
  { id: 2, title: 'UX Designer', company: 'Apple', salary: '$90k - $130k', location: 'Hybrid', trend: 'Stable' },
  { id: 3, title: 'Frontend Developer', company: 'Meta', salary: '$110k - $150k', location: 'On-site', trend: 'Up' },
  { id: 4, title: 'QA Analyst', company: 'Amazon', salary: '$70k - $100k', location: 'Remote', trend: 'Down' },
  { id: 5, title: 'Product Manager', company: 'Microsoft', salary: '$130k - $180k', location: 'Hybrid', trend: 'Up' },
  { id: 6, title: 'Cybersecurity Analyst', company: 'IBM', salary: '$100k - $140k', location: 'Remote', trend: 'Up' },
];

const ASSESSMENT_STEPS = [
  { page: 'aptitude', category: 'Aptitude', title: 'Aptitude Assessment Page' },
  { page: 'reasoning', category: 'Reasoning', title: 'Reasoning Assessment Page' },
  { page: 'psychometric', category: 'Psychometric', title: 'Psychometric Assessment Page' },
];

const PAGE_IMAGES = {
  home: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
  auth: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  Aptitude: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80',
  Reasoning: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
  Psychometric: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
};

const COURSE_OPTIONS = {
  after10th: [
    'Diploma in Computer Engineering',
    'Diploma in Information Technology',
    'Diploma in UI/UX and Graphic Design',
    'Foundation in Science (PCM)',
    'Foundation in Commerce',
  ],
  afterIntermediate: [
    'B.Tech in Computer Science',
    'BCA (Bachelor of Computer Applications)',
    'B.Sc in Data Science',
    'BBA (Bachelor of Business Administration)',
    'Bachelor in Design (UI/UX)',
  ],
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4000';

async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error(`Cannot connect to API at ${API_BASE}. Start the backend server and database.`);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function scoreToCareer(scores) {
  const { analytical, creative, social, technical } = scores;

  const map = {
    software: technical * 2 + analytical * 1.4 + social * 0.4,
    data: analytical * 2 + technical * 1.2 + creative * 0.3,
    product: social * 1.8 + analytical * 1 + creative * 0.9,
    designer: creative * 2 + social * 1 + analytical * 0.6,
  };

  return [...CAREERS]
    .map((c) => ({ ...c, match: Math.min(99, Math.round(map[c.id] * 6)) }))
    .sort((a, b) => b.match - a.match);
}

function App() {
  const [page, setPage] = useState('home');
  const [authMode, setAuthMode] = useState('signup');
  const [user, setUser] = useState(null);

  const [selectedInsight, setSelectedInsight] = useState(null);
  
  const [academicDetails, setAcademicDetails] = useState(() => {
    const saved = localStorage.getItem('cpf_academic');
    return saved ? JSON.parse(saved) : { degree: '', institution: '', gpa: '', year: '' };
  });

  const [savedPathways, setSavedPathways] = useState(() => {
    const saved = localStorage.getItem('cpf_portfolio');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cpf_academic', JSON.stringify(academicDetails));
  }, [academicDetails]);

  useEffect(() => {
    localStorage.setItem('cpf_portfolio', JSON.stringify(savedPathways));
  }, [savedPathways]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    educationLevel: '',
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [scores, setScores] = useState({ analytical: 0, creative: 0, social: 0, technical: 0 });
  const [subScores, setSubScores] = useState({ Aptitude: 0, Reasoning: 0, Psychometric: 0 });
  const [answersCount, setAnswersCount] = useState(0);
  const [savedReports, setSavedReports] = useState([]);

  const reportRef = useRef(null);

  useEffect(() => {
    const persisted = localStorage.getItem('cpf_user');
    if (persisted) {
      try {
        const parsed = JSON.parse(persisted);
        if (parsed?.token) {
          setUser(parsed);
          setPage('dashboard');
        }
      } catch {
        localStorage.removeItem('cpf_user');
      }
    }
  }, []);

  useEffect(() => {
    // whenever the user logs in or comes back to the dashboard/history pages,
    // make sure we have the latest set of reports from the server. this
    // prevents the count from lagging behind when a report is saved in the
    // background and the user immediately navigates back to the dashboard.
    if (!user?.token) return;
    if (page !== 'dashboard') return;

    apiRequest('/api/reports', {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((data) => setSavedReports(data.reports || []))
      .catch(() => setSavedReports([]));
  }, [user?.token, page]);

  const rankedCareers = useMemo(() => scoreToCareer(scores), [scores]);
  const topCareer = rankedCareers[0];
  const isAssessmentPage = page === 'aptitude' || page === 'reasoning' || page === 'psychometric';
  const questionsByCategory = useMemo(
    () => ({
      Aptitude: QUESTIONS.filter((q) => q.category === 'Aptitude'),
      Reasoning: QUESTIONS.filter((q) => q.category === 'Reasoning'),
      Psychometric: QUESTIONS.filter((q) => q.category === 'Psychometric'),
    }),
    []
  );
  const categoryCounts = useMemo(
    () =>
      QUESTIONS.reduce(
        (acc, q) => ({ ...acc, [q.category]: (acc[q.category] || 0) + 1 }),
        { Aptitude: 0, Reasoning: 0, Psychometric: 0 }
      ),
    []
  );

  // derived statistics for the history page and dashboard
  const historyStats = useMemo(() => {
    const total = savedReports.length;
    const avg = total > 0 ? Math.round(savedReports.reduce((sum, r) => sum + r.match, 0) / total) : 0;
    let most = 'None';
    if (total > 0) {
      const counts = savedReports.reduce((acc, r) => {
        acc[r.topCareer] = (acc[r.topCareer] || 0) + 1;
        return acc;
      }, {});
      most = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }
    return { total, avg, most };
  }, [savedReports]);

  useEffect(() => {
    if (!isAssessmentPage) return;
    setTimeLeft(TIMER_SECONDS);
  }, [isAssessmentPage, stepIndex, qIndex]);

  useEffect(() => {
    if (!isAssessmentPage) return;
    if (timeLeft <= 0) {
      submitOption(null, null);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isAssessmentPage]);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (
      !form.email ||
      !form.password ||
      (authMode === 'signup' && (!form.name || !form.educationLevel))
    ) {
      alert('Please fill all required fields.');
      return;
    }

    try {
      const payload =
        authMode === 'signup'
          ? {
            name: form.name,
            email: form.email,
            password: form.password,
            educationLevel: form.educationLevel,
          }
          : { email: form.email, password: form.password };

      const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const profile = { ...data.user, token: data.token };
      setUser(profile);
      localStorage.setItem('cpf_user', JSON.stringify(profile));
      setPage('dashboard');
      setForm({
        name: '',
        email: '',
        password: '',
        educationLevel: '',
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('cpf_user');
    setUser(null);
    setSavedReports([]);
    setPage('home');
  };

  const startAssessment = () => {
    if (!user) {
      setPage('auth');
      return;
    }
    setScores({ analytical: 0, creative: 0, social: 0, technical: 0 });
    setSubScores({ Aptitude: 0, Reasoning: 0, Psychometric: 0 });
    setStepIndex(0);
    setQIndex(0);
    setAnswersCount(0);
    setPage(ASSESSMENT_STEPS[0].page);
  };

  const submitOption = (option, optionIndex) => {
    const currentStep = ASSESSMENT_STEPS[stepIndex];
    const category = currentStep.category;
    const currentQuestions = questionsByCategory[category];
    const categoryScore = optionIndex === null ? 0 : Math.max(1, 4 - optionIndex);

    // Calculate new scores immediately to prevent stale state issues
    let newScores = { ...scores };
    if (option) {
      newScores = {
        analytical: scores.analytical + (option.w.analytical || 0),
        creative: scores.creative + (option.w.creative || 0),
        social: scores.social + (option.w.social || 0),
        technical: scores.technical + (option.w.technical || 0),
      };
      setScores(newScores);
    }
    let newSubScores = {
      ...subScores,
      [category]: subScores[category] + categoryScore,
    };
    setSubScores(newSubScores);

    setAnswersCount((prev) => prev + 1);
    const next = qIndex + 1;
    if (next < currentQuestions.length) {
      setQIndex(next);
      return;
    }

    const nextStep = stepIndex + 1;
    if (nextStep >= ASSESSMENT_STEPS.length) {
      setPage('result');
      // Automatically save the assessment when completed
      if (user?.token) {
        const newRanked = scoreToCareer(newScores);
        const newTop = newRanked[0];
        apiRequest('/api/reports', {
          method: 'POST',
          headers: { Authorization: `Bearer ${user.token}` },
          body: JSON.stringify({
            topCareer: newTop?.title || 'N/A',
            match: newTop?.match || 0,
            scores: newScores,
            subScores: newSubScores,
            careerRanking: newRanked,
          }),
        }).then(data => {
            setSavedReports((prev) => {
               // Prevent duplicates
               if (prev.find(r => r.id === data.report.id)) return prev;
               return [data.report, ...prev].slice(0, 50);
            });
            setAnswersCount(0);
        }).catch(err => console.error('Failed to save assessment:', err));
      }
      return;
    }
    setStepIndex(nextStep);
    setQIndex(0);
    setPage(ASSESSMENT_STEPS[nextStep].page);
  };

  const downloadReport = async () => {
    if (!reportRef.current) {
      throw new Error('Report content is not ready yet.');
    }

    const safeName = (user?.name || 'student')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '');

    const opt = {
      margin: 0.5,
      filename: `cpf-report-${safeName || 'student'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    };

    await html2pdf().set(opt).from(reportRef.current).save();
  };

  const downloadDetailedReport = async (reportData) => {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 20px;">
        <h2>Career Assessment Report</h2>
        <hr />
        <p><b>Name:</b> ${reportData.name || 'N/A'}</p>
        <p><b>Email:</b> ${reportData.email || 'N/A'}</p>
        <p><b>Assessment Date:</b> ${reportData.date || 'N/A'}</p>
        <hr />
        <p><b>Top Career Match:</b> ${reportData.topCareer || 'N/A'}</p>
        <p><b>Match Score:</b> ${reportData.match || 0}%</p>
        
        <h3>Skill Scores</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="background-color: #f0f0f0;">
            <td style="border: 1px solid #ccc; padding: 8px;"><b>Skill</b></td>
            <td style="border: 1px solid #ccc; padding: 8px;"><b>Score</b></td>
          </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 8px;">Analytical</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${reportData.scores?.analytical || 'N/A'}</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 8px;">Creative</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${reportData.scores?.creative || 'N/A'}</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 8px;">Social</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${reportData.scores?.social || 'N/A'}</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 8px;">Technical</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${reportData.scores?.technical || 'N/A'}</td>
          </tr>
        </table>

        <h3>Career Ranking</h3>
        <ol>
          ${(reportData.careerRanking || []).map(c => `<li>${c.title} - ${c.match}% Match</li>`).join('')}
        </ol>
      </div>
    `;

    const safeName = (user?.name || 'student')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '');

    const opt = {
      margin: 0.5,
      filename: `cpf-report-${safeName}-${reportData.date?.replace(/\D/g, '') || 'export'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    };

    await html2pdf().set(opt).html(htmlContent).save();
  };

  const renderAssessmentSection = (title, category) => {
    const sectionQuestions = questionsByCategory[category];
    const currentQuestion = sectionQuestions[qIndex];

    if (!currentQuestion) return null;

    return (
      <section className="panel assessment-panel">
        <div className="assessment-hero">
          <img src={PAGE_IMAGES[category]} alt={`${category} assessment visual`} />
        </div>
        <h2>{title}</h2>
        <p>Question {qIndex + 1} / {sectionQuestions.length}</p>
        <p>Total Answered: {answersCount + 1} / {QUESTIONS.length}</p>
        <p>
          Sub Assessment: <b>{category}</b>
        </p>
        <div className={`timer-chip ${timeLeft <= 10 ? 'danger' : ''}`}>
          Time Left: {timeLeft}s
        </div>
        <div className="progress-wrap">
          <div style={{ width: `${((qIndex + 1) / sectionQuestions.length) * 100}%` }} />
        </div>
        <div className="question-card">
          <span className="question-badge">Real-Time Scenario Question</span>
          <h3>{currentQuestion.text}</h3>
        </div>
        <div className="options-grid">
          {currentQuestion.options.map((option, optionIndex) => (
            <button key={option.label} className="option" onClick={() => submitOption(option, optionIndex)}>
              {option.label}
            </button>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="cpf-shell">
      <div className="cpf-bg" />
      <nav className="cpf-nav">
        <div className="brand" onClick={() => setPage('home')}>
          <div className="brand-mark">CPF</div>
          <div>
            <p>Career Path Finder</p>
            <span>Student Dashboard</span>
          </div>
        </div>

        <div className="nav-actions">
          <button onClick={() => setPage('home')}><Home size={16} /> Home</button>
          <button onClick={() => setPage('market')}><Briefcase size={16} /> Market</button>
          {user && <button onClick={() => setPage('dashboard')}><LayoutDashboard size={16} /> Dashboard</button>}
          {user && <button onClick={() => setPage('academic')}><GraduationCap size={16} /> Academic Details</button>}
          {user && <button onClick={() => setPage('portfolio')}><Bookmark size={16} /> Portfolio</button>}
          {!user ? (
            <button onClick={() => setPage('auth')}><UserRound size={16} /> Sign Up</button>
          ) : (
            <button onClick={logout}><LogOut size={16} /> Logout</button>
          )}
        </div>
      </nav>

      <main className="cpf-main">
        {page === 'home' && (
          <section className="panel hero-panel">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="hero-split">
              <div>
                <h1>Find your best career path with guided assessment.</h1>
                <p>
                  Complete a smart assessment, view your result, download report, and track everything in your dashboard.
                </p>
                <div className="hero-cta">
                  <button className="primary" onClick={startAssessment}><PlayCircle size={17} /> Start Assessment</button>
                  <button className="ghost" onClick={() => setPage('auth')}><UserRound size={17} /> Create Account</button>
                </div>
              </div>
              <img className="hero-image" src={PAGE_IMAGES.home} alt="Students planning careers" />
            </motion.div>
          </section>
        )}

        {page === 'auth' && (
          <section className="panel auth-panel">
            <div className="auth-media">
              <img src={PAGE_IMAGES.auth} alt="Students collaborating" />
            </div>
            <div>
              <h2>{authMode === 'signup' ? 'Sign Up' : 'Login'}</h2>
              <form onSubmit={handleAuth}>
                {authMode === 'signup' && (
                  <>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    />
                    <select
                      value={form.educationLevel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          educationLevel: e.target.value,
                        }))
                      }
                    >
                      <option value="">Select Education Stage</option>
                      <option value="after10th">After 10th</option>
                      <option value="afterIntermediate">After Intermediate</option>
                    </select>

                  </>
                )}
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                />
                <button className="primary" type="submit">{authMode === 'signup' ? 'Create Account' : 'Login'}</button>
              </form>
              <p className="switch-link">
                {authMode === 'signup' ? 'Already have an account?' : 'New here?'}{' '}
                <button onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')}>
                  {authMode === 'signup' ? 'Login' : 'Sign Up'}
                </button>
              </p>
            </div>
          </section>
        )}

        {page === 'aptitude' && renderAssessmentSection('Aptitude Assessment Page', 'Aptitude')}
        {page === 'reasoning' && renderAssessmentSection('Reasoning Assessment Page', 'Reasoning')}
        {page === 'psychometric' && renderAssessmentSection('Psychometric Assessment Page', 'Psychometric')}

        {page === 'result' && (
          <section className="panel result-panel">
            <h2>Result Page</h2>
            <div ref={reportRef} className="report-card">
              <h3>Career Assessment Report</h3>
              <p><b>Name:</b> {user?.name}</p>
              <p><b>Email:</b> {user?.email}</p>
              <p><b>Date:</b> {new Date().toLocaleString()}</p>
              <hr />
              <p><b>Top Career Match:</b> {topCareer?.title} ({topCareer?.match}%)</p>
              <p><b>Focus:</b> {topCareer?.focus}</p>
              <p><b>Estimated Salary:</b> {topCareer?.salary || 'N/A'}</p>
              <div className="score-grid">
                <article><span>Analytical</span><b>{scores.analytical}</b></article>
                <article><span>Creative</span><b>{scores.creative}</b></article>
                <article><span>Social</span><b>{scores.social}</b></article>
                <article><span>Technical</span><b>{scores.technical}</b></article>
              </div>
              <h4>Sub-Assessments</h4>
              <div className="score-grid">
                <article>
                  <span>Aptitude</span>
                  <b>{subScores.Aptitude} / {categoryCounts.Aptitude * 4}</b>
                </article>
                <article>
                  <span>Reasoning</span>
                  <b>{subScores.Reasoning} / {categoryCounts.Reasoning * 4}</b>
                </article>
                <article>
                  <span>Psychometric</span>
                  <b>{subScores.Psychometric} / {categoryCounts.Psychometric * 4}</b>
                </article>
              </div>
              <h4>Career Ranking</h4>
              <ol className="career-ranking-list">
                {rankedCareers.map((c) => (
                  <li key={c.id}>
                    <div>
                      <strong>{c.title}</strong> - {c.match}% | {c.salary}
                    </div>
                    <button className="ghost small-btn" onClick={() => {
                      setSelectedInsight(c);
                      setPage('insight');
                    }}>View Blueprint</button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="result-actions">
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await downloadReport();
                  } catch (err) {
                    alert(err.message);
                  }
                }}
              >
                <Download size={16} /> Download Report (PDF)
              </button>
              <button
                className="ghost"
                onClick={() => {
                  // report has already been saved when the assessment completed;
                  // just navigate back
                  setPage('dashboard');
                }}
              >
                <LayoutDashboard size={16} /> Go To Dashboard
              </button>
            </div>
          </section>
        )}

        {page === 'academic' && user && (
          <section className="panel academic-panel">
            <div className="dash-head">
              <div>
                <h2>Academic Details</h2>
                <p>Manage your educational background and qualifications</p>
              </div>
            </div>
            <div className="academic-content">
              <form 
                className="academic-form" 
                onSubmit={(e) => {
                  e.preventDefault();
                  alert("Academic details saved locally!");
                }}
              >
                <div className="form-group">
                  <label>Degree / Qualification</label>
                  <input 
                    type="text" 
                    placeholder="e.g. B.Tech in Computer Science" 
                    value={academicDetails.degree} 
                    onChange={(e) => setAcademicDetails(prev => ({...prev, degree: e.target.value}))} 
                  />
                </div>
                <div className="form-group">
                  <label>Institution Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Stanford University" 
                    value={academicDetails.institution} 
                    onChange={(e) => setAcademicDetails(prev => ({...prev, institution: e.target.value}))} 
                  />
                </div>
                <div className="form-group">
                  <label>GPA / Percentage</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 3.8 or 85%" 
                    value={academicDetails.gpa} 
                    onChange={(e) => setAcademicDetails(prev => ({...prev, gpa: e.target.value}))} 
                  />
                </div>
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 2024" 
                    value={academicDetails.year} 
                    onChange={(e) => setAcademicDetails(prev => ({...prev, year: e.target.value}))} 
                  />
                </div>
                <button className="primary" type="submit">Save Academic Details</button>
              </form>
            </div>
          </section>
        )}

        {page === 'dashboard' && user && (
          <section className="panel dashboard-panel">
            <div className="dash-head">
              <div>
                <h2>Dashboard</h2>
                <p>Welcome, {user.name}. Manage your results and re-attempt assessment.</p>
              </div>
              <button className="primary" onClick={startAssessment}><BookOpen size={16} /> New Assessment</button>
            </div>

            <div className="stats-row">
              <article>
                <span>Assessments Completed</span>
                {/* bind to the same derived statistic so the dashboard and history
                    panels always agree */}
                <b>{historyStats.total}</b>
              </article>
              <article>
                <span>Top Current Match</span>
                <b>{topCareer?.title || 'Not Available'}</b>
              </article>
              <article>
                <span>Estimated Salary</span>
                <b>{topCareer?.salary || 'N/A'}</b>
              </article>
              <article>
                <span>Match Score</span>
                <b>{topCareer?.match || 0}%</b>
              </article>
            </div>

            <h3 className="table-title"><ChartSpline size={16} /> Recent Reports</h3>
            <div className="report-list">
              {savedReports.length === 0 && <p className="empty">No reports saved yet. Complete an assessment first.</p>}
              {savedReports.map((item) => (
                <article key={item.id}>
                  <div>
                    <b>{item.topCareer}</b>
                    <p>{item.date}</p>
                  </div>
                  <span>{item.match}%</span>
                </article>
              ))}
            </div>
          </section>
        )}


        {page === 'market' && (
          <section className="panel market-panel">
            <div className="dash-head">
              <div>
                <h2>Market Opportunities</h2>
                <p>Live Market Data & Career Trends</p>
              </div>
            </div>
            <div className="jobs-list">
              {MARKET_JOBS.map((job) => (
                <article key={job.id} className="job-card">
                  <div className="job-info">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                    <div className="job-meta">
                      <span className="salary"><BadgeDollarSign size={14} /> {job.salary}</span>
                      <span className="location"><MapPin size={14} /> {job.location}</span>
                    </div>
                  </div>
                  <div className={`job-trend ${job.trend.toLowerCase()}`}>
                    {job.trend === 'Up' && <><TrendingUp size={14} /> GROWING</>}
                    {job.trend === 'Down' && <><TrendingDown size={14} /> DECLINING</>}
                    {job.trend === 'Stable' && <><Minus size={14} /> STABLE</>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'portfolio' && user && (
          <section className="panel portfolio-panel">
            <div className="dash-head">
              <div>
                <h2>My Portfolio</h2>
                <p>Your collection of saved career pathways</p>
              </div>
            </div>

            <div className="portfolio-list">
              {savedPathways.length === 0 && (
                <div className="empty-state">
                  <p>No pathways saved yet.</p>
                </div>
              )}
              {savedPathways.map(careerId => {
                const career = CAREERS.find(c => c.id === careerId);
                if (!career) return null;
                return (
                  <article key={career.id} className="job-card portfolio-card" onClick={() => {
                    setSelectedInsight(career);
                    setPage('insight');
                  }}>
                    <div className="job-info">
                      <h3>{career.title}</h3>
                      <p>{career.focus}</p>
                    </div>
                    <button
                      className="icon-btn delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSavedPathways(prev => prev.filter(c => c !== career.id));
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {page === 'insight' && selectedInsight && (
          <section className="panel insight-panel">
            <div className="insight-header">
              <button className="ghost" onClick={() => setPage(user ? 'portfolio' : 'home')}><Home size={16} /> Back</button>
              <h2>{selectedInsight.title}</h2>
            </div>
            <div className="insight-content">
              <div className="insight-intro">
                <p className="subtitle">EXPERT PERSPECTIVE</p>
                <h3>Career Blueprint</h3>
                <p>A deeper look into your future pathway.</p>
              </div>

              <button
                className="primary full-width"
                onClick={() => {
                  if (!savedPathways.includes(selectedInsight.id)) {
                    setSavedPathways(prev => [...prev, selectedInsight.id]);
                    alert(`${selectedInsight.title} saved to Portfolio!`);
                  } else {
                    alert('Already in Portfolio!');
                  }
                }}
              >
                <Bookmark size={16} />
                {savedPathways.includes(selectedInsight.id) ? 'Saved to Portfolio' : 'Add to My Portfolio'}
              </button>

              <div className="roadmap-section">
                <p className="subtitle">PROFESSIONAL ROADMAP</p>
                <div className="roadmap-card">
                  <div className="roadmap-step">
                    <div className="step-marker"></div>
                    <div className="step-content">
                      <h4>Phase 1: Foundation</h4>
                      <h5>Core Principles & Systems</h5>
                      <p>Focus on fundamental theory, mathematics, and early practical applications.</p>
                    </div>
                  </div>
                  <div className="roadmap-step">
                    <div className="step-marker"></div>
                    <div className="step-content">
                      <h4>Phase 2: Specialization</h4>
                      <h5>Advanced Methodologies</h5>
                      <p>Deep dive into industry-specific tools and advanced architectural patterns.</p>
                    </div>
                  </div>
                  <div className="roadmap-step last">
                    <div className="step-marker"></div>
                    <div className="step-content">
                      <h4>Phase 3: Leadership</h4>
                      <h5>Strategic Implementation</h5>
                      <p>Scaling systems and leading cross-functional teams toward technical excellence.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="insight-cards">
                <article className="stat-card">
                  <div className="icon-wrapper blue"><Briefcase size={20} /></div>
                  <div>
                    <h4>Environment</h4>
                    <p>Collaborative, agile-focused settings with high focus on systemic planning.</p>
                  </div>
                </article>
                <article className="stat-card">
                  <div className="icon-wrapper red"><TrendingUp size={20} /></div>
                  <div>
                    <h4>Growth Outlook</h4>
                    <p>Projected 22% decade-over-decade growth in total demand.</p>
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
