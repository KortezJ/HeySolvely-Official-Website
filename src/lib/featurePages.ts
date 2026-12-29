export interface FeaturePageContent {
  slug: string
  path?: string
  eyebrow: string
  title: string
  description: string
  detailHeading: string
  detail: string
  highlights: string[]
  steps: Array<{ title: string; description: string }>
  examples: Array<{ title: string; description: string; prompt: string }>
  faqs: Array<{ question: string; answer: string }>
  related: string[]
  visualLabel: string
  visualValue: string
  visualSecondary: string
  visualFormat?: 'code'
  seoTitle: string
  seoDescription: string
}

export const featurePagePath = (page: Pick<FeaturePageContent, 'slug' | 'path'>) =>
  page.path ?? '/features/' + page.slug

export function getFeaturePageByPath(path: string): FeaturePageContent | undefined {
  const canonicalPath = path === '/features/focus-mode' ? '/features/undetectability' : path
  return featurePages.find(page => featurePagePath(page) === canonicalPath)
}

export const featurePages: FeaturePageContent[] = [
  {
    slug: 'instant-capture',
    eyebrow: 'AI Screen Tutor',
    title: 'AI screen tutor for homework questions',
    description: 'Use HeySolvely’s desktop Quick Assist shortcut to capture your screen and get an explanation of the question you are working on.',
    detailHeading: 'Ask about the question already on your screen',
    detail: 'Quick Assist sends a screen capture to the AI for context. Keep the question and its instructions visible, then ask for a hint or a worked explanation. Follow up in the overlay when a step needs clarification.',
    highlights: ['Capture the current screen with a shortcut', 'Ask for a hint or a worked explanation', 'Change the shortcut in settings'],
    steps: [
      { title: 'Show the question', description: 'Open the problem on your screen and make sure the text is large enough to read.' },
      { title: 'Use Quick Assist', description: 'Press Command + Enter on Mac or Control + Enter on Windows by default. You can customize the shortcut in settings.' },
      { title: 'Review the explanation', description: 'Read the response in the overlay. Ask a follow-up if a step needs more detail.' },
    ],
    examples: [
      { title: 'A worksheet question', description: 'Keep the complete equation and its instructions visible. Check the numbers in the response against the worksheet.', prompt: 'Explain the first step and why it works.' },
      { title: 'A multiple-choice practice question', description: 'Include every answer choice in the capture. Review the reasoning for each option against your course material.', prompt: 'Explain which choice fits and why the others do not.' },
    ],
    faqs: [
      { question: 'Does Quick Assist capture a selected region?', answer: 'Quick Assist captures the screen for context. Keep the relevant question visible and close or move any private information you do not want included.' },
      { question: 'Can I change the keyboard shortcut?', answer: 'Yes. The default is Command + Enter on Mac and Control + Enter on Windows. You can set a custom shortcut in settings.' },
      { question: 'Can it read handwriting or diagrams?', answer: 'It can attempt to interpret visible content, but small handwriting, labels and complex diagrams may be misread. Check the response against the original question.' },
    ],
    related: ['step-by-step', 'ai-math-tutor', 'ai-coding-tutor', 'universal-helper'],
    visualLabel: 'Example question',
    visualValue: '3x + 7 = 22',
    visualSecondary: 'Quick Assist → explanation',
    seoTitle: 'AI Screen Tutor & Screen Capture Homework Help | HeySolvely',
    seoDescription: 'See how HeySolvely’s AI screen tutor uses Quick Assist for on-screen questions, with Mac and Windows shortcuts, a worked example and capture limitations.',
  },
  {
    slug: 'step-by-step',
    eyebrow: 'Step-by-Step AI',
    title: 'Understand the steps behind a solution',
    description: 'Ask HeySolvely to explain a problem one step at a time, then use follow-up questions to work through the reasoning.',
    detailHeading: 'See why each step works',
    detail: 'A useful explanation connects the question to each move in the solution. Ask for a hint if you want to try the next step yourself, or ask for a full walkthrough when you need to review the method.',
    highlights: ['Ask for hints or a complete walkthrough', 'Clarify a step with a follow-up', 'Check the reasoning against the original problem'],
    steps: [
      { title: 'Identify the goal', description: 'Read the question and identify what you need to find or explain.' },
      { title: 'Ask for the reasoning', description: 'Capture the problem and request a step-by-step explanation or a hint.' },
      { title: 'Check your work', description: 'Try the next step yourself, then verify the result using the original question.' },
    ],
    examples: [
      { title: 'Solving a linear equation', description: 'For 3x + 7 = 22, subtract 7 to get 3x = 15, then divide by 3 to get x = 5. Substitute 5 to check the result.', prompt: 'Give me one hint for 3x + 7 = 22 and let me try the next step.' },
      { title: 'Understanding a loop', description: 'For a short loop, ask which values the counter takes on each iteration and how they change the final result.', prompt: 'Trace this loop one iteration at a time.' },
    ],
    faqs: [
      { question: 'Can I ask for a hint first?', answer: 'Yes. Ask for a hint or the next step without the full answer, then request more detail if you need it.' },
      { question: 'Does it only work for math?', answer: 'You can also ask about science, code and other study material. Results depend on the clarity of the question and the model’s response.' },
      { question: 'How should I verify an answer?', answer: 'Check calculations by substitution or another method. For code, run a small example and compare the actual output with the explanation.' },
    ],
    related: ['instant-capture', 'reference-files', 'universal-helper'],
    visualLabel: 'Example explanation',
    visualValue: '3x = 15 → x = 5',
    visualSecondary: 'Divide both sides by 3',
    seoTitle: 'Step-by-Step AI Homework Explanations | HeySolvely',
    seoDescription: 'See how HeySolvely explains homework problems step by step. Explore a worked equation, hints, follow-up questions and ways to verify answers.',
  },
  {
    slug: 'study-vault',
    eyebrow: 'Study History',
    title: 'Revisit saved study sessions',
    description: 'Review saved HeySolvely sessions in the dashboard and return to the explanations or transcripts you want to study again.',
    detailHeading: 'Return to the context of a session',
    detail: 'The dashboard can show saved assistant sessions and lecture transcripts. Open a session to review what was recorded, then use it alongside your course material when studying.',
    highlights: ['Browse saved sessions in the dashboard', 'Review available transcripts and session content', 'Copy a transcript into your notes'],
    steps: [
      { title: 'Finish a session', description: 'Use the overlay for a question or a lecture session while you study.' },
      { title: 'Open the dashboard', description: 'Sign in and look for the saved session you want to review.' },
      { title: 'Review the details', description: 'Open the session and check the available transcript or conversation before making notes.' },
    ],
    examples: [
      { title: 'Review after class', description: 'Open a saved lecture session and use the transcript to find the passage you want to revisit.', prompt: 'Note the topic and date of the session before reviewing it.' },
      { title: 'Return to a question', description: 'Review the conversation from a study session to recall which explanation you asked for.', prompt: 'Compare the saved explanation with your original problem.' },
    ],
    faqs: [
      { question: 'Where can I review a saved session?', answer: 'Open the HeySolvely dashboard while signed in and select a saved session from the session list.' },
      { question: 'Will every session contain a transcript?', answer: 'No. A transcript appears when one is available for that session. A question-only session may not have lecture audio or transcript text.' },
      { question: 'Can I use the transcript in my notes?', answer: 'When a transcript is available, use Copy transcript and paste it into your notes. Review the text for errors first.' },
    ],
    related: ['lecture-transcription', 'share-export', 'reference-files'],
    visualLabel: 'Example session',
    visualValue: 'Biology lecture',
    visualSecondary: 'Open saved transcript',
    seoTitle: 'Review Saved Study Sessions | HeySolvely',
    seoDescription: 'Find out how to review saved HeySolvely study sessions and available lecture transcripts in the dashboard.',
  },
  {
    slug: 'undetectability',
    eyebrow: 'Undetectability',
    title: 'Use the on-screen overlay with visibility controls',
    description: 'HeySolvely’s desktop overlay has a visibility setting designed to keep it out of supported screen shares and recordings.',
    detailHeading: 'Check visibility in your own setup',
    detail: 'The overlay includes an Undetectable setting. Whether an app captures a window can depend on the operating system, capture method and sharing software. Test your setup before sharing your screen, and follow the rules of your course or workplace.',
    highlights: ['Control overlay visibility in the desktop app', 'Move or dismiss the overlay when needed', 'Verify your screen-sharing setup before use'],
    steps: [
      { title: 'Open the desktop overlay', description: 'Bring up HeySolvely using its configured overlay shortcut.' },
      { title: 'Check the setting', description: 'Review the visibility setting in the app and choose the appropriate mode.' },
      { title: 'Test your share', description: 'Use a test recording or preview in your sharing app to confirm what viewers can see.' },
    ],
    examples: [
      { title: 'Before a presentation', description: 'Preview a test share to confirm which windows appear before presenting to other people.', prompt: 'Check the recording with the same display and sharing app you plan to use.' },
      { title: 'During a study session', description: 'Move or close the overlay when it obscures the problem you are reading.', prompt: 'Check your course rules before using the overlay during an activity.' },
    ],
    faqs: [
      { question: 'Is the overlay always hidden from recordings?', answer: 'No. Capture behavior varies by operating system and recording software. Test the exact setup you intend to use.' },
      { question: 'Does this make activity undetectable to other software?', answer: 'The setting concerns overlay visibility in supported capture workflows. It does not guarantee that other software cannot detect the app or its activity.' },
      { question: 'Can I turn the setting off?', answer: 'The desktop app includes a visibility toggle. Use the setting appropriate for your session and the rules that apply.' },
    ],
    related: ['instant-capture', 'universal-helper', 'step-by-step'],
    visualLabel: 'Visibility setting',
    visualValue: 'Overlay controls',
    visualSecondary: 'Verify with a test share',
    seoTitle: 'Undetectability and Overlay Visibility | HeySolvely',
    seoDescription: 'Understand HeySolvely’s overlay visibility setting, its screen-sharing limitations and how to check your recording setup.',
  },
  {
    slug: 'share-export',
    eyebrow: 'Copy Transcripts',
    title: 'Copy lecture transcripts into your notes',
    description: 'Use Copy transcript in a saved HeySolvely session to move available lecture text into your own notes or document.',
    detailHeading: 'Keep a readable copy for review',
    detail: 'A saved transcript can be copied from the dashboard. Paste it into a document, edit errors and organize it around the topics you need to review. Only share class material when you have permission.',
    highlights: ['Copy an available session transcript', 'Paste into your preferred notes app', 'Review names and technical terms for accuracy'],
    steps: [
      { title: 'Find the session', description: 'Open the saved lecture session in the HeySolvely dashboard.' },
      { title: 'Copy the transcript', description: 'Select Copy transcript when the session has transcript text.' },
      { title: 'Organize your notes', description: 'Paste the text into your document and check it against the lecture.' },
    ],
    examples: [
      { title: 'Make a study outline', description: 'Paste the transcript into a document and group the text under the lecture’s main topics.', prompt: 'Create headings for the main ideas in your copied transcript.' },
      { title: 'Prepare group notes', description: 'After checking permissions, share a cleaned-up excerpt with classmates who need it.', prompt: 'Check names, definitions and permission before sharing.' },
    ],
    faqs: [
      { question: 'What can I copy?', answer: 'The dashboard offers Copy transcript when the selected session has transcript text.' },
      { question: 'Does Copy transcript create a PDF?', answer: 'Copy transcript puts text on your clipboard. Paste it into a document editor if you want to format or export it there.' },
      { question: 'Should I check the text before sharing?', answer: 'Yes. Transcription can miss words or names. Review the text and confirm you have permission to share it.' },
    ],
    related: ['lecture-transcription', 'study-vault', 'reference-files'],
    visualLabel: 'Example workflow',
    visualValue: 'Copy transcript',
    visualSecondary: 'Paste into your notes',
    seoTitle: 'Copy and Share Lecture Transcripts | HeySolvely',
    seoDescription: 'Learn how to copy a saved HeySolvely lecture transcript into your notes, review it for errors and share permitted excerpts.',
  },
  {
    slug: 'universal-helper',
    eyebrow: 'Universal Helper',
    title: 'Get study help across your desktop apps',
    description: 'Use the HeySolvely overlay with questions visible in your browser, documents or desktop coursework.',
    detailHeading: 'Work with the material already open',
    detail: 'Quick Assist uses a screen capture for context, so you can ask about the content you are viewing. Readable text and a clear question help. Some protected windows or screen content may not be available to capture.',
    highlights: ['Ask about visible browser coursework', 'Use the same shortcut with desktop documents', 'Follow up on an explanation in the overlay'],
    steps: [
      { title: 'Open your material', description: 'Bring the question or document into view in the app you are using.' },
      { title: 'Capture the screen', description: 'Use Quick Assist to provide the screen as context for your question.' },
      { title: 'Return to your work', description: 'Read the response, verify it against the source and continue in your original app.' },
    ],
    examples: [
      { title: 'A browser assignment', description: 'With a word problem open in your course site, ask what information the problem gives you.', prompt: 'List the values given and what I need to find.' },
      { title: 'A document or code editor', description: 'With a paragraph or short code sample visible, ask for an explanation of the part you find confusing.', prompt: 'Explain the part I am looking at in simpler terms.' },
    ],
    faqs: [
      { question: 'Do I need a browser extension?', answer: 'The screen-capture workflow is part of the desktop app. Open the material on your screen and use the overlay shortcut.' },
      { question: 'Does every app work with capture?', answer: 'Some apps or protected content can restrict screen capture. Check that the material is visible and readable in your setup.' },
      { question: 'Can I use it on Mac and Windows?', answer: 'Quick Assist uses Command + Enter on Mac and Control + Enter on Windows by default. The shortcut can be customized.' },
    ],
    related: ['instant-capture', 'step-by-step', 'reference-files'],
    visualLabel: 'Example workflow',
    visualValue: 'Browser · Document',
    visualSecondary: 'One desktop shortcut',
    seoTitle: 'On-Screen Study Help Across Apps | HeySolvely',
    seoDescription: 'See how HeySolvely provides screen-aware study help across browser and desktop workflows, with practical examples and capture limitations.',
  },
  {
    slug: 'lecture-transcription',
    eyebrow: 'Lecture Transcription',
    title: 'Turn lecture audio into a transcript',
    description: 'Use HeySolvely’s live transcription with your microphone or system audio, then review the available transcript in your saved sessions.',
    detailHeading: 'Keep lecture context close at hand',
    detail: 'Choose the audio source in settings and start a transcription session. When transcript text is available, you can review or copy it. The overlay can use recent transcript context when that option is enabled.',
    highlights: ['Choose microphone or system audio', 'Review available transcripts in the dashboard', 'Use recent transcript context in the overlay when enabled'],
    steps: [
      { title: 'Choose an audio source', description: 'In settings, select microphone for room audio or system audio for supported playback. Grant the permissions your system requests.' },
      { title: 'Start transcription', description: 'Begin a session and check that the transcript is receiving the audio you expect.' },
      { title: 'Review the session', description: 'Open the saved session in the dashboard and copy the transcript if you want to edit it elsewhere.' },
    ],
    examples: [
      { title: 'An in-person lecture', description: 'Choose the microphone and place it where speech is clear. Check the transcript for names and specialized terms.', prompt: 'Review a short passage after class for unfamiliar terms.' },
      { title: 'A recorded class', description: 'Choose system audio where supported and verify that the playback is being captured before relying on the transcript.', prompt: 'Check that text appears during the first minute of playback.' },
    ],
    faqs: [
      { question: 'Can I transcribe system audio?', answer: 'System audio is an available audio source in settings. Availability and permissions can vary by operating system and setup.' },
      { question: 'Can the overlay answer using the transcript?', answer: 'When transcript context is enabled, the overlay can use recent transcript text. Long sessions may exceed the context included in an answer.' },
      { question: 'Is a transcript always accurate?', answer: 'No. Background noise, overlapping speakers and technical terms can cause errors. Review important passages and obtain any required recording consent.' },
    ],
    related: ['study-vault', 'share-export', 'reference-files'],
    visualLabel: 'Example session',
    visualValue: 'Lecture transcript',
    visualSecondary: 'Microphone or system audio',
    seoTitle: 'Live Lecture Transcription and Notes | HeySolvely',
    seoDescription: 'Learn how to use HeySolvely live lecture transcription with microphone or system audio, review sessions and copy transcripts into notes.',
  },
  {
    slug: 'reference-files',
    eyebrow: 'Mode Reference Files',
    title: 'Ask questions using your own reference files',
    description: 'Attach supported documents to a custom HeySolvely mode so the overlay can use their extracted text as context when you ask a question.',
    detailHeading: 'Give the assistant material to refer to',
    detail: 'Reference files are available with Pro. A mode can hold up to five files of up to 10 MB each. Text extraction is limited to 40,000 characters per file and 60,000 characters across the combined reference context.',
    highlights: ['Attach reference files to a custom mode', 'Use text-based PDFs and supported document formats', 'Keep important passages within the extracted text limits'],
    steps: [
      { title: 'Create or edit a mode', description: 'Open the modes settings and select a custom mode for the material you want to reference.' },
      { title: 'Attach a supported file', description: 'Add a document such as a text-based PDF, DOCX, TXT or Markdown file. Check the file size and available slots.' },
      { title: 'Ask about the material', description: 'Select that mode in the overlay and ask a specific question about the reference. Check the answer against the source.' },
    ],
    examples: [
      { title: 'Course notes', description: 'Attach text-based lecture notes to a mode and ask how a concept is defined in those notes.', prompt: 'How do my course notes define this term?' },
      { title: 'A project brief', description: 'Attach a short written brief and ask the assistant to summarize the requirements relevant to your current task.', prompt: 'Which requirements in the brief apply to this task?' },
    ],
    faqs: [
      { question: 'Which file formats are supported?', answer: 'Supported formats include TXT, Markdown, CSV, JSON, HTML, XML, RTF, DOCX and PDF. PDF extraction works with embedded text and has limitations with complex layouts.' },
      { question: 'Can it read scanned PDFs or images?', answer: 'The reference-file extractor does not perform optical character recognition. Scans, handwriting, charts and images may not provide usable text.' },
      { question: 'Will every page be included?', answer: 'Not necessarily. Text is capped at 40,000 characters per file and 60,000 characters combined in attachment order. Later content may be omitted.' },
    ],
    related: ['step-by-step', 'lecture-transcription', 'instant-capture'],
    visualLabel: 'Example mode',
    visualValue: 'Course notes',
    visualSecondary: 'Reference text → context',
    seoTitle: 'AI Reference Files for Custom Modes | HeySolvely',
    seoDescription: 'Learn how to attach documents to HeySolvely custom modes, including supported formats, Pro access, text limits and scanned PDF limitations.',
  },
  {
    slug: 'ai-math-tutor',
    path: '/ai-math-tutor',
    eyebrow: 'AI Math Tutor',
    title: 'AI math tutor for homework',
    description: 'Bring a math problem into view and ask HeySolvely to explain the method, show a step or give you a hint through the desktop overlay.',
    detailHeading: 'Work through the method behind the answer',
    detail: 'Use Quick Assist with the complete problem visible. Ask for a hint to try the next step yourself, or request a worked explanation. Verify equations, units and the final result against the original question.',
    highlights: ['Ask about visible equations and word problems', 'Request a hint or a full walkthrough', 'Follow up on a step you want explained'],
    steps: [
      { title: 'Show the full problem', description: 'Keep the equation, instructions and any relevant values visible at a readable size.' },
      { title: 'Ask for the method', description: 'Use Quick Assist and say whether you want a hint, an explanation or a worked solution.' },
      { title: 'Check your answer', description: 'Substitute the result into the original equation or check the units and assumptions in a word problem.' },
    ],
    examples: [
      { title: 'Factor a quadratic', description: 'For x² − 5x + 6 = 0, look for two numbers whose product is 6 and whose sum is −5. The factors are (x − 2)(x − 3), giving x = 2 or x = 3.', prompt: 'Why can I set each factor equal to zero?' },
      { title: 'Set up a word problem', description: 'If a $40 item is discounted by 25%, the discount is 0.25 × 40 = $10. Subtract it to get a sale price of $30.', prompt: 'Explain which amount the percentage applies to.' },
    ],
    faqs: [
      { question: 'Can I ask for a hint before seeing the answer?', answer: 'Yes. Ask for only the first step or a hint, then follow up when you are ready to check your work.' },
      { question: 'Can it read handwritten math or diagrams?', answer: 'The overlay can attempt to interpret visible material. Small handwriting, symbols and complex diagrams can be misread, so check the response against the original.' },
      { question: 'How should I check a math answer?', answer: 'Substitute a proposed solution into the original equation. For a word problem, check the units and whether the result makes sense in context.' },
    ],
    related: ['instant-capture', 'step-by-step', 'ai-coding-tutor'],
    visualLabel: 'Example math question',
    visualValue: 'x² − 5x + 6 = 0',
    visualSecondary: 'Factor → solve → verify',
    seoTitle: 'AI Math Tutor for Step-by-Step Homework Help | HeySolvely',
    seoDescription: 'Explore HeySolvely’s on-screen AI math tutor with worked algebra examples, hints and guidance for checking equations and word problems.',
  },
  {
    slug: 'ai-coding-tutor',
    path: '/ai-coding-tutor',
    eyebrow: 'AI Coding Tutor',
    title: 'AI coding tutor for code on your screen',
    description: 'Ask HeySolvely to explain a visible code sample, trace a loop or help you reason through an error in your editor.',
    detailHeading: 'Understand code one step at a time',
    detail: 'Keep the relevant code and error message visible, then use Quick Assist to ask a specific question. The overlay can explain the visible context and answer follow-ups. Run tests in your own development environment to verify suggestions.',
    highlights: ['Trace the values in a visible code sample', 'Ask about an error and its likely cause', 'Request an explanation of a suggested change'],
    steps: [
      { title: 'Show the code and error', description: 'Open the relevant lines and any error message. Remove passwords, tokens and other private data before capture.' },
      { title: 'Ask a focused question', description: 'Use Quick Assist and include the expected behavior or sample input in your question.' },
      { title: 'Test the explanation', description: 'Trace a small input or run a test in your editor. Compare the observed behavior with the suggested reasoning.' },
    ],
    examples: [
      { title: 'Trace a Python loop', description: 'Starting with total = 0, a loop that adds 2, 4 and 6 changes total to 2, then 6, then 12.', prompt: 'Trace the value of total after each iteration.' },
      { title: 'Investigate an index error', description: 'A list of length 3 has indices 0 through 2. A loop using range(len(items) + 1) also reaches 3, which is outside the list.', prompt: 'Explain why this loop raises an IndexError.' },
    ],
    faqs: [
      { question: 'Can I ask about an error in my editor?', answer: 'Yes. Keep the relevant code and error message visible and include what you expected to happen. Hidden code or dependencies may be missing from the context.' },
      { question: 'Does HeySolvely run my code?', answer: 'This workflow provides explanations from the visible context. Run code and tests in your own environment to verify the result.' },
      { question: 'Can I use it with a browser-based coding exercise?', answer: 'You can ask about readable code visible in your browser using the desktop overlay. Capture availability can vary with your setup.' },
    ],
    related: ['instant-capture', 'step-by-step', 'universal-helper', 'ai-math-tutor'],
    visualLabel: 'Example Python loop',
    visualValue: 'total = 0\nfor n in [2, 4, 6]:\n    total += n',
    visualFormat: 'code',
    visualSecondary: 'Trace the result → 12 when total starts at 0',
    seoTitle: 'AI Coding Tutor for On-Screen Code Explanations | HeySolvely',
    seoDescription: 'Learn how to use HeySolvely’s AI coding tutor to trace visible code, understand errors and verify explanations with practical Python examples.',
  },
]
