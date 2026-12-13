import { StorySimMode } from '../utils/storySimulations';

export type StoryTheme = 'Smart Hardware' | 'AI Assistants' | 'Data & NLP' | 'Everyday Apps';

export interface StoryComparison {
  label: string;
  beforePct: number;
  afterPct: number;
  beforeText: string;
  afterText: string;
}

export interface DataStory {
  id: string;
  number: string;
  theme: StoryTheme;
  year: string;
  title: string;
  shortTitle: string;
  headlineMetric: string;
  metricCaption: string;
  oneLiner: string;
  everydayProblem: string;
  dataBreakthrough: string;
  takeawayLesson: string;
  simMode: StorySimMode;
  simTitle: string;
  simLeftLabel: string;
  simRightLabel: string;
  simDefault: number;
  accentHex: string;
  visualPattern: 'wave' | 'clusters' | 'pulse' | 'bars' | 'nodes' | 'shield';
  constellation: {
    x: number; // 0..1
    y: number; // 0..1
  };
  connectedIds: string[];
  comparisons: StoryComparison[];
}

export interface CareerStep {
  period: string;
  role: string;
  place: string;
  story: string;
}

export const IMPACT_HIGHLIGHTS = [
  {
    value: '+20%',
    label: 'Higher model accuracy at Elevate Labs',
    context: 'Large-scale feature engineering with Pandas & NumPy',
  },
  {
    value: '−60%',
    label: 'Lower voice assistant latency',
    context: 'Async real-time pipeline with LiveKit & Gemini',
  },
  {
    value: 'Edge AI',
    label: 'Real-time pothole & suspension vision',
    context: 'Computer vision running live on Raspberry Pi 4B',
  },
  {
    value: 'Guardrailed',
    label: 'Safe academic AI tutoring',
    context: 'LangChain safety checks built at Tutor-ology',
  },
];

export const DATA_STORIES: DataStory[] = [
  {
    id: 'road-anomaly-pi',
    number: '01',
    theme: 'Smart Hardware',
    year: '2026 — 2027',
    title: 'Smoother Rides Over Broken Roads',
    shortTitle: 'Road Anomaly Pi',
    headlineMetric: 'Real-Time',
    metricCaption: 'Computer vision pothole detection paired with active suspension on Raspberry Pi 4B',
    oneLiner:
      'Engineered an edge vision system on Raspberry Pi 4B that spots potholes and cracks live and adjusts vehicle suspension before impact.',
    everydayProblem:
      'Potholes and sudden road cracks jolt passengers and wear down vehicles because regular shocks only react after the wheel has already hit the bump.',
    dataBreakthrough:
      'Trained lightweight edge computer vision on Raspberry Pi 4B to detect road hazards in real time and immediately actuate an active suspension mechanism to absorb vibrations.',
    takeawayLesson: 'When data meets hardware at the edge, machines can react before humans even feel the bump.',
    simMode: 'caution',
    simTitle: 'Tune Pothole Detection Sensitivity',
    simLeftLabel: 'React to Every Surface Crack',
    simRightLabel: 'Trigger Only on Deep Potholes',
    simDefault: 52,
    accentHex: '#2563EB',
    visualPattern: 'pulse',
    constellation: { x: 0.78, y: 0.78 },
    connectedIds: ['ai-voice-agent', 'elevate-career-nlp'],
    comparisons: [
      {
        label: 'Ride stability over rough patches',
        beforePct: 44,
        afterPct: 88,
        beforeText: 'Passive shocks',
        afterText: 'Active response',
      },
      {
        label: 'On-device hazard reaction speed',
        beforePct: 30,
        afterPct: 92,
        beforeText: 'After impact',
        afterText: 'Live edge vision',
      },
    ],
  },
  {
    id: 'ai-voice-agent',
    number: '02',
    theme: 'AI Assistants',
    year: '2025',
    title: 'Instant Voice AI With Real Memory',
    shortTitle: 'AI Voice Agent',
    headlineMetric: '−60%',
    metricCaption: 'Lower response latency across multi-turn voice conversations with LiveKit & Gemini',
    oneLiner:
      'Built a real-time voice assistant with persistent memory, live web search, and weather tools—cutting awkward response lag by roughly 60%.',
    everydayProblem:
      'Most voice bots feel robotic because they pause for seconds between sentences and forget what you asked just two questions ago.',
    dataBreakthrough:
      'Engineered an asynchronous audio and streaming pipeline with LiveKit and the Google Gemini API, pairing persistent conversation memory with live search and weather APIs.',
    takeawayLesson: 'Cutting delay turns a stiff voice command tool into a natural human conversation.',
    simMode: 'buffer',
    simTitle: 'Balance Reply Speed vs. Context Window',
    simLeftLabel: 'Instant Short Replies',
    simRightLabel: 'Deep Multi-Turn Context',
    simDefault: 64,
    accentHex: '#059669',
    visualPattern: 'wave',
    constellation: { x: 0.8, y: 0.34 },
    connectedIds: ['tutor-ology-chatbot', 'road-anomaly-pi'],
    comparisons: [
      {
        label: 'Conversation response delay',
        beforePct: 85,
        afterPct: 34,
        beforeText: 'Baseline lag',
        afterText: '60% faster',
      },
      {
        label: 'Multi-turn memory & live tool recall',
        beforePct: 28,
        afterPct: 93,
        beforeText: 'Single prompt',
        afterText: 'Persistent + live APIs',
      },
    ],
  },
  {
    id: 'tutor-ology-chatbot',
    number: '03',
    theme: 'AI Assistants',
    year: '2026',
    title: 'Safe AI Tutoring Built for Students',
    shortTitle: 'Tutor-ology AI',
    headlineMetric: 'Guardrailed',
    metricCaption: 'Real-time academic assistant with LangChain safety and topic guardrails',
    oneLiner:
      'Created a Python study assistant at Tutor-ology that answers subject-specific questions accurately while blocking off-topic or unsafe outputs.',
    everydayProblem:
      'General AI chatbots easily drift off-subject or hallucinate when students ask syllabus questions—making educators hesitant to bring them into classrooms.',
    dataBreakthrough:
      'Implemented LangChain-based guardrails around a subject-focused Python assistant so responses stay safe, accurate, and strictly aligned with academic goals.',
    takeawayLesson: 'Trustworthy AI is not just about smart answers—it is about knowing what never to say.',
    simMode: 'caution',
    simTitle: 'Adjust Academic Guardrail Strictness',
    simLeftLabel: 'Broad Open Discussion',
    simRightLabel: 'Strict Syllabus Only',
    simDefault: 60,
    accentHex: '#D97706',
    visualPattern: 'shield',
    constellation: { x: 0.48, y: 0.72 },
    connectedIds: ['ai-voice-agent', 'elevate-career-nlp'],
    comparisons: [
      {
        label: 'Answers staying on academic topic',
        beforePct: 58,
        afterPct: 96,
        beforeText: 'Unfiltered chat',
        afterText: 'LangChain guardrails',
      },
      {
        label: 'Real-time student question clarity',
        beforePct: 45,
        afterPct: 91,
        beforeText: 'Static notes',
        afterText: 'Instant guidance',
      },
    ],
  },
  {
    id: 'elevate-career-nlp',
    number: '04',
    theme: 'Data & NLP',
    year: '2025',
    title: 'Smarter Career & Resume Matching',
    shortTitle: 'Elevate Career NLP',
    headlineMetric: '+15–20%',
    metricCaption: 'Model accuracy boost from Pandas/NumPy feature engineering & semantic NLP matching',
    oneLiner:
      'Cleaned large datasets at Elevate Labs and built Rasa + NLTK semantic resume ranking deployed in interactive Streamlit prototypes.',
    everydayProblem:
      'Messy raw datasets dragged down predictions, and rigid keyword filters routinely overlooked qualified candidates whose resumes used different wording.',
    dataBreakthrough:
      'Preprocessed large datasets with Pandas and NumPy to boost accuracy by 15–20%, applied TF-IDF semantic matching with Rasa and NLTK, and deployed live Streamlit prototypes for rapid testing.',
    takeawayLesson: 'Clean features and thoughtful language matching beat bigger models every single time.',
    simMode: 'caution',
    simTitle: 'Tune Resume-to-Role Match Threshold',
    simLeftLabel: 'Explore Diverse Candidates',
    simRightLabel: 'Top Semantic Matches Only',
    simDefault: 54,
    accentHex: '#2563EB',
    visualPattern: 'bars',
    constellation: { x: 0.24, y: 0.3 },
    connectedIds: ['tutor-ology-chatbot', 'lost-and-found-app'],
    comparisons: [
      {
        label: 'Predictive model accuracy',
        beforePct: 68,
        afterPct: 88,
        beforeText: 'Raw data',
        afterText: '+15–20% lift',
      },
      {
        label: 'Prototype testing turnaround',
        beforePct: 32,
        afterPct: 90,
        beforeText: 'Offline notebooks',
        afterText: 'Live Streamlit app',
      },
    ],
  },
  {
    id: 'lost-and-found-app',
    number: '05',
    theme: 'Everyday Apps',
    year: '2025 — 2026',
    title: 'Reuniting People With Lost Items',
    shortTitle: 'Lost & Found App',
    headlineMetric: 'Live Sync',
    metricCaption: 'Full-stack recovery platform with React, Vite, Appwrite triggers & secure photos',
    oneLiner:
      'Built a fast full-stack Lost & Found platform with real-time database triggers, smart search filtering, and secure image uploads.',
    everydayProblem:
      'Campus and community lost-and-found boards rely on scattered messages and noticeboards, leaving recovered belongings unclaimed for weeks.',
    dataBreakthrough:
      'Combined React, Vite, and Appwrite with real-time database triggers, structured filtering, and secure image handling so owners spot and claim items effortlessly.',
    takeawayLesson: 'Good data engineering also means organizing everyday chaos into a clean, instant product.',
    simMode: 'buffer',
    simTitle: 'Set Search Match Breadth',
    simLeftLabel: 'Exact Title & Tag Match',
    simRightLabel: 'Broad Category & Photo Match',
    simDefault: 58,
    accentHex: '#7C3AED',
    visualPattern: 'nodes',
    constellation: { x: 0.24, y: 0.76 },
    connectedIds: ['elevate-career-nlp', 'road-anomaly-pi'],
    comparisons: [
      {
        label: 'Search & item filtering clarity',
        beforePct: 35,
        afterPct: 92,
        beforeText: 'Scattered chats',
        afterText: 'Live filtered feed',
      },
      {
        label: 'Real-time update & photo verification',
        beforePct: 26,
        afterPct: 94,
        beforeText: 'Manual checks',
        afterText: 'Appwrite triggers',
      },
    ],
  },
];

export const CAREER_STORY: CareerStep[] = [
  {
    period: 'Mar 2026 — Jun 2026',
    role: 'AI Intern',
    place: 'Tutor-ology',
    story:
      'Developed a real-time Python educational chatbot answering subject-specific academic queries, implementing LangChain guardrails to keep student responses safe, reliable, and on-topic.',
  },
  {
    period: 'May 2025 — Jun 2025',
    role: 'AI & ML Intern',
    place: 'Elevate Labs',
    story:
      'Engineered features on large datasets with Pandas and NumPy to boost model accuracy by 15–20%, built Rasa + NLTK semantic resume-ranking modules, and shipped interactive Streamlit prototypes.',
  },
  {
    period: '2025 — 2027',
    role: 'Applied AI, Vision & Full-Stack Builder',
    place: 'Indore, Madhya Pradesh',
    story:
      'Building end-to-end intelligent systems—from real-time Raspberry Pi pothole vision with active suspension to low-latency Gemini voice agents and full-stack web applications.',
  },
];
