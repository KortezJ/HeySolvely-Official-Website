export interface ComparisonRow {
  feature: string
  heysolvely: string
  competitor: string
}

export interface ComparisonFaq {
  question: string
  answer: string
}

export interface Comparison {
  slug: string
  competitor: string
  seoTitle: string
  seoDescription: string
  intro: string
  heysolvelyBestFor: string
  competitorBestFor: string
  competitorStrengths: string[]
  differences: string[]
  rows: ComparisonRow[]
  sourceLabel: string
  sourceUrl: string
  faqs: ComparisonFaq[]
}

export const comparisons: Comparison[] = [
  {
    slug: 'heysolvely-vs-quizlet',
    competitor: 'Quizlet',
    seoTitle: 'HeySolvely vs Quizlet | AI Homework Help Comparison',
    seoDescription: 'Compare HeySolvely and Quizlet for homework help, step-by-step explanations, lecture support, flashcards, and study workflows.',
    intro: 'Quizlet is built around flashcards, study sets, practice tests, study guides, and AI study tools. HeySolvely is built for students who want real-time help with the question, lecture, or material already on their screen.',
    heysolvelyBestFor: 'Students who want contextual help while they work through a problem or lecture.',
    competitorBestFor: 'Students who want to build flashcards, study guides, and practice tests from class materials.',
    competitorStrengths: [
      'Large flashcard and study-set ecosystem',
      'AI study guides, flashcards, and practice tests',
      'Textbook and question solutions for supported material',
    ],
    differences: [
      'HeySolvely starts with the work in front of you instead of requiring you to build or find a study set first.',
      'HeySolvely is designed around screen-aware desktop help and real-time explanations.',
      'Quizlet is the stronger fit when your main goal is flashcard practice, retrieval, and exam review.',
    ],
    rows: [
      { feature: 'Primary workflow', heysolvely: 'Live help with the question or lecture on your screen', competitor: 'Flashcards, study sets, practice tests, and study guides' },
      { feature: 'Step-by-step explanations', heysolvely: 'Core answer workflow', competitor: 'Available for supported questions and solutions' },
      { feature: 'Screen-aware desktop help', heysolvely: 'Core product focus', competitor: 'Not listed as a core workflow on the referenced feature pages' },
      { feature: 'Lecture support', heysolvely: 'Real-time transcription and organized notes', competitor: 'Study materials can be transformed into guides and practice content' },
      { feature: 'Flashcard practice', heysolvely: 'Not the core product focus', competitor: 'Core product focus' },
    ],
    sourceLabel: 'Quizlet study activities and expert solutions',
    sourceUrl: 'https://help.quizlet.com/hc/en-us/articles/360030841732-Studying-on-Quizlet',
    faqs: [
      { question: 'Is HeySolvely better than Quizlet for homework help?', answer: 'They serve different primary workflows. HeySolvely is designed for live, contextual help while you work through a question. Quizlet is especially strong for flashcards, study sets, practice tests, and study guides.' },
      { question: 'Does HeySolvely replace Quizlet flashcards?', answer: 'No. HeySolvely is focused on screen-aware explanations and lecture support. If your main study method is flashcards and spaced review, Quizlet may be a better fit.' },
      { question: 'Can I use HeySolvely to understand a problem instead of only getting an answer?', answer: 'Yes. The core experience is designed around explanations and showing how to break a problem down, with concise answers available when you need them.' },
    ],
  },
  {
    slug: 'heysolvely-vs-gauth',
    competitor: 'Gauth',
    seoTitle: 'HeySolvely vs Gauth | AI Homework Helper Comparison',
    seoDescription: 'Compare HeySolvely and Gauth for math, science, homework answers, step-by-step explanations, screen help, and lecture support.',
    intro: 'Gauth is an AI homework helper where students can type or upload a question and receive step-by-step solutions, detailed explanations, and access to real tutors. HeySolvely is designed around a desktop workflow that can help with the question or lesson already visible on your screen.',
    heysolvelyBestFor: 'Students who want a desktop study assistant that stays with them across the apps and questions they are working on.',
    competitorBestFor: 'Students who want to upload a specific question and receive an answer, explanation, or tutor support.',
    competitorStrengths: [
      'Type-or-upload homework questions across many subjects',
      'Step-by-step solutions and detailed explanations',
      'Access to real tutors for difficult assignments',
    ],
    differences: [
      'HeySolvely is designed around screen context, so students can ask for help without switching away from the work they are doing.',
      'Gauth is a strong fit for a focused upload-and-solve question workflow.',
      'HeySolvely extends the workflow from individual questions to live study sessions and lecture support.',
    ],
    rows: [
      { feature: 'Primary workflow', heysolvely: 'Desktop screen-aware study help', competitor: 'Type or upload a homework question' },
      { feature: 'Step-by-step explanations', heysolvely: 'Core answer workflow', competitor: 'Core homework-help workflow' },
      { feature: 'Screen-aware desktop help', heysolvely: 'Core product focus', competitor: 'Question upload is the primary entry point' },
      { feature: 'Lecture support', heysolvely: 'Real-time transcription and organized notes', competitor: 'Not the primary workflow described on the homepage' },
      { feature: 'Human tutor support', heysolvely: 'AI-first experience', competitor: 'Real tutor support is available' },
    ],
    sourceLabel: 'Gauth AI homework helper',
    sourceUrl: 'https://www.gauthmath.com/',
    faqs: [
      { question: 'Is HeySolvely the same as Gauth?', answer: 'No. Both can help explain homework questions, but HeySolvely is built around a desktop screen-aware workflow, while Gauth emphasizes typing or uploading a question and can connect students with tutors.' },
      { question: 'Which is better for math homework?', answer: 'Both can support math questions with explanations. HeySolvely is designed for help while the problem is already on your screen; Gauth is designed for uploading or entering a specific question.' },
      { question: 'Does HeySolvely provide tutor access?', answer: 'HeySolvely is an AI-first study assistant. Its focus is fast, contextual explanations and lecture support rather than a human tutor marketplace.' },
    ],
  },
  {
    slug: 'heysolvely-vs-quizard',
    competitor: 'Quizard',
    seoTitle: 'HeySolvely vs Quizard | AI Homework Tutor Comparison',
    seoDescription: 'Compare HeySolvely and Quizard for homework help, photo questions, step-by-step explanations, subjects, desktop study help, and lecture support.',
    intro: 'Quizard is an academic copilot built around taking a picture of a question and getting an answer, with follow-up questions and explanations across subjects. HeySolvely is designed for students who want help directly in their desktop workflow.',
    heysolvelyBestFor: 'Students who want live study help without leaving the desktop app, browser, or lecture they are working in.',
    competitorBestFor: 'Students who want a mobile-first photo-to-answer homework helper with follow-up explanations.',
    competitorStrengths: [
      'Photo-based question entry',
      'Answers and follow-up explanations across many subjects',
      'Mobile app workflow for on-the-go questions',
    ],
    differences: [
      'HeySolvely is designed for desktop study sessions and screen context instead of a camera-first question flow.',
      'Quizard is a strong fit when taking a picture of a question is the fastest way to ask for help.',
      'HeySolvely adds lecture-oriented support and an always-available desktop workflow.',
    ],
    rows: [
      { feature: 'Primary workflow', heysolvely: 'Live screen-aware desktop help', competitor: 'Take a picture and get an answer' },
      { feature: 'Follow-up explanations', heysolvely: 'Step-by-step explanations and hints', competitor: 'Follow-up questions and examples' },
      { feature: 'Desktop workflow', heysolvely: 'Core product focus', competitor: 'Mobile app is the primary entry point' },
      { feature: 'Lecture support', heysolvely: 'Real-time transcription and organized notes', competitor: 'Not the primary workflow described on the homepage' },
      { feature: 'Subject coverage', heysolvely: 'Math, science, coding, and more', competitor: 'Math, biology, English, history, physics, computer science, and more' },
    ],
    sourceLabel: 'Quizard AI academic copilot',
    sourceUrl: 'https://www.quizard.ai/',
    faqs: [
      { question: 'What is the main difference between HeySolvely and Quizard?', answer: 'Quizard starts with a photo of a question. HeySolvely starts with the work already visible on your desktop and helps you understand it in context.' },
      { question: 'Does HeySolvely work for more than math?', answer: 'Yes. HeySolvely is intended for math, science, coding, humanities, and other subjects where students need clear explanations.' },
      { question: 'Is Quizard better for mobile homework questions?', answer: 'Quizard may be a better fit when taking a photo is the fastest way to ask. HeySolvely is designed for desktop study sessions and live lecture support.' },
    ],
  },
  {
    slug: 'heysolvely-vs-solvely-ai',
    competitor: 'Solvely AI',
    seoTitle: 'HeySolvely vs Solvely AI | Homework Help Comparison',
    seoDescription: 'Compare HeySolvely and Solvely AI for homework help, step-by-step explanations, math solving, study tools, lecture notes, and desktop workflows.',
    intro: 'Solvely AI describes homework solving, notes, flashcards, quizzes, study guides, and exam-prep tools. HeySolvely is being built around a focused desktop assistant for live screen help, explanations, and lecture support.',
    heysolvelyBestFor: 'Students who want a desktop-first assistant that helps with the work in front of them in real time.',
    competitorBestFor: 'Students who want a broad web and mobile study platform with built-in homework and exam-prep tools.',
    competitorStrengths: [
      'Homework solving and subject-specific study tools',
      'Notes, flashcards, quizzes, study guides, and exam preparation',
      'Web, mobile, and browser-based access',
    ],
    differences: [
      'HeySolvely is focused on the desktop moment when a student is stuck, rather than a large library of separate study tools.',
      'HeySolvely is designed around live screen context and step-by-step help across the apps a student already uses.',
      'Solvely AI may be the better fit for students who want a broad, all-in-one study library today.',
    ],
    rows: [
      { feature: 'Primary workflow', heysolvely: 'Desktop screen-aware study help', competitor: 'Web and mobile study platform with multiple tools' },
      { feature: 'Step-by-step homework help', heysolvely: 'Core answer workflow', competitor: 'Core homework-solving workflow' },
      { feature: 'Desktop overlay workflow', heysolvely: 'Core product direction', competitor: 'Web, mobile, and browser access are the published focus' },
      { feature: 'Lecture support', heysolvely: 'Real-time transcription and organized notes', competitor: 'Recording-to-text and study-material tools' },
      { feature: 'Flashcards, quizzes, and study guides', heysolvely: 'See the test-prep guides for available practice', competitor: 'Core product categories' },
    ],
    sourceLabel: 'Solvely AI study tools',
    sourceUrl: 'https://solvely.ai/',
    faqs: [
      { question: 'Is HeySolvely the same company as Solvely AI?', answer: 'No. HeySolvely and Solvely AI are separate products. This comparison is specifically to help students understand the difference between a desktop-first assistant and a broad web and mobile study platform.' },
      { question: 'Which is better for step-by-step homework help?', answer: 'Both products describe step-by-step homework support. HeySolvely is focused on the question already visible on your desktop, while Solvely AI offers a wider set of study tools across web and mobile.' },
      { question: 'Which should I choose for flashcards and quizzes?', answer: 'Solvely AI is the better fit for students who want those study tools today. HeySolvely is focused first on live desktop help, explanations, and lecture support.' },
    ],
  },
]

export function getComparison(slug: string) {
  return comparisons.find((comparison) => comparison.slug === slug)
}
