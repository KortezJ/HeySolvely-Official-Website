export interface ComparisonGuide {
  task: string
  heysolvely: string
  alternative: string
  decision: string
}

export const comparisonGuides: Record<string, ComparisonGuide> = {
  'heysolvely-vs-quizlet': {
    task: 'You have lecture notes on cell biology and want to prepare for a quiz.',
    heysolvely: 'Use lecture transcription or a saved transcript to revisit the explanation. Ask a follow-up about a term you still find confusing.',
    alternative: 'Use Quizlet study guides or flashcards to turn notes into material for repeated recall and practice.',
    decision: 'Choose the workflow that matches the next task. Revisiting an explanation and practicing recall are useful at different stages.',
  },
  'heysolvely-vs-gauth': {
    task: 'You are working through an algebra assignment and need help understanding one step.',
    heysolvely: 'Keep the question visible on your desktop, use Quick Assist and ask why the next step follows.',
    alternative: 'Type or upload the question to Gauth to request a step-by-step explanation. Gauth also advertises access to human tutors.',
    decision: 'Choose screen context when you are already at your desktop. An upload or a tutor can be useful when you want a separate question workflow.',
  },
  'heysolvely-vs-quizard': {
    task: 'A question is on a printed worksheet while you are away from your computer.',
    heysolvely: 'When you return to your desktop, make the question visible and use Quick Assist to ask about the part you find difficult.',
    alternative: 'Quizard emphasizes taking a photo in its mobile app and asking follow-up questions about the answer.',
    decision: 'A mobile photo workflow can fit a printed worksheet. A desktop overlay can fit coursework already open on your computer.',
  },
  'heysolvely-vs-solvely-ai': {
    task: 'You want to understand a homework problem now and organize your review material afterward.',
    heysolvely: 'Use the desktop overlay for the visible problem. Revisit saved sessions or available lecture transcripts in the dashboard.',
    alternative: 'Solvely AI describes homework solving, flashcards, quizzes, study guides and lecture notes across its study tools.',
    decision: 'Consider whether your priority is contextual desktop help or a broader collection of study activities. Check each product’s current availability and plan details.',
  },
}
