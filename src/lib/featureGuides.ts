export interface FeatureGuide {
  heading: string
  situation: string
  steps: Array<{ title: string; detail: string }>
  check: string
}

export const featureGuides: Record<string, FeatureGuide> = {
  'ai-math-tutor': {
    heading: 'Worked example with a quadratic',
    situation: 'A practice problem asks you to solve x² − 5x + 6 = 0 by factoring. Ask for a hint about choosing the factors.',
    steps: [
      { title: 'Find the pair', detail: 'Look for two numbers that multiply to 6 and add to −5. The numbers −2 and −3 satisfy both conditions.' },
      { title: 'Factor and solve', detail: 'Write (x − 2)(x − 3) = 0. A product is zero when at least one factor is zero, so x = 2 or x = 3.' },
      { title: 'Check both values', detail: 'For x = 2, the expression is 4 − 10 + 6 = 0. For x = 3, it is 9 − 15 + 6 = 0.' },
    ],
    check: 'This walkthrough illustrates the method. Check the original equation, signs and any restrictions in your own problem. Small symbols and diagrams can be misread by the overlay.',
  },
  'ai-coding-tutor': {
    heading: 'Worked example with a Python index error',
    situation: 'A practice loop uses range(len(items) + 1) to access each element of a three-item list. The final iteration raises an IndexError.',
    steps: [
      { title: 'Trace the indices', detail: 'With three items, valid indices are 0, 1 and 2. range(len(items) + 1) also produces 3.' },
      { title: 'Explain the failure', detail: 'Accessing items[3] goes past the end of the list. Ask the overlay to explain the difference between a length and the last valid index.' },
      { title: 'Verify a correction', detail: 'Use range(len(items)) when indexing is needed, or loop directly over the items. Run a small test in your own editor to confirm the behavior.' },
    ],
    check: 'The overlay sees the code and error text you show it. Missing files, hidden state or unreadable text can change the diagnosis. Test any suggested change yourself.',
  },
  'instant-capture': {
    heading: 'Worked example from a screen',
    situation: 'Suppose a worksheet asks you to solve 4x + 6 = 22. The equation and the instruction are visible on your screen.',
    steps: [
      { title: 'Capture the question', detail: 'Use Quick Assist with the full equation visible. Include the instruction if the worksheet asks for a particular method.' },
      { title: 'Ask about the first move', detail: 'Ask why subtracting 6 from both sides leaves 4x = 16. Dividing both sides by 4 then gives x = 4.' },
      { title: 'Verify the result', detail: 'Substitute 4 into the original equation. The left side becomes 4 × 4 + 6 = 22.' },
    ],
    check: 'Quick Assist may misread small symbols or crowded layouts. Compare the captured question and every important number with your original screen.',
  },
  'step-by-step': {
    heading: 'Worked example with a hint',
    situation: 'A word problem says a notebook costs $3 more than a pen and the two cost $11 together. You want to understand how to set up the equation.',
    steps: [
      { title: 'Define the unknown', detail: 'Let p be the price of the pen. The notebook costs p + 3, so the total is p + (p + 3) = 11.' },
      { title: 'Solve one step at a time', detail: 'Combine terms to get 2p + 3 = 11. Subtract 3, then divide by 2 to get p = 4.' },
      { title: 'Check in context', detail: 'The pen costs $4 and the notebook costs $7. Their total is $11 and the difference is $3.' },
    ],
    check: 'Ask for the next step only if you want to practice. Check that the explanation uses the same units and assumptions as the problem.',
  },
  'study-vault': {
    heading: 'Example of reviewing a saved session',
    situation: 'After a biology class, you want to revisit a discussion of cell membranes and a question you asked during the lecture.',
    steps: [
      { title: 'Find the session', detail: 'Open the dashboard while signed in and locate the saved lecture session.' },
      { title: 'Review the relevant passage', detail: 'If a transcript is available, find the explanation of the membrane. Check technical terms against your class notes.' },
      { title: 'Make a review note', detail: 'Copy the available transcript into your notes and write a short summary in your own words.' },
    ],
    check: 'A saved question may have a conversation without a transcript. Availability depends on what was recorded and saved in the session.',
  },
  undetectability: {
    heading: 'Example of checking screen-share visibility',
    situation: 'Before presenting a practice slide deck, you want to know what a test recording shows when the desktop overlay is open.',
    steps: [
      { title: 'Review the visibility setting', detail: 'Open the desktop app settings and choose the overlay visibility setting appropriate for the session.' },
      { title: 'Run a test share', detail: 'Use the preview or a short recording in the same sharing app and with the same display selection you plan to use.' },
      { title: 'Inspect the recording', detail: 'Watch the result yourself. If the overlay appears, close or move it before presenting and check the sharing setup.' },
    ],
    check: 'Capture behavior varies across operating systems and sharing apps. The setting does not guarantee invisibility or prevent other software from detecting app activity. Follow applicable course and workplace rules.',
  },
  'share-export': {
    heading: 'Example of turning a transcript into notes',
    situation: 'A lecture transcript covers the water cycle. You want a short review note that separates the main ideas from the raw transcript.',
    steps: [
      { title: 'Copy the available text', detail: 'Open the saved lecture session and select Copy transcript if it is available.' },
      { title: 'Organize the material', detail: 'Paste into your notes app and group the text under evaporation, condensation and precipitation.' },
      { title: 'Check the wording', detail: 'Compare key definitions with the lecture or course materials and correct any transcription errors.' },
    ],
    check: 'Copy transcript places text on the clipboard. Formatting and file export depend on the app you paste into. Get permission before sharing class material.',
  },
  'universal-helper': {
    heading: 'Example with a document and code editor',
    situation: 'You are reading a programming assignment in a browser and have a short Python function open in your editor.',
    steps: [
      { title: 'Show the relevant context', detail: 'Bring the assignment and the function into view. Close unrelated private information before capturing the screen.' },
      { title: 'Ask a specific question', detail: 'Use Quick Assist and ask what the function returns for an input of 3. Include the expected behavior in your question.' },
      { title: 'Verify in the editor', detail: 'Trace the function with that input or run a small test. Compare the actual output with the explanation.' },
    ],
    check: 'The overlay relies on visible screen context. Small text, protected windows and hidden code may be unavailable or misread.',
  },
  'lecture-transcription': {
    heading: 'Example of reviewing a lecture transcript',
    situation: 'You are studying a lecture on photosynthesis and want to revisit the difference between light-dependent reactions and the Calvin cycle.',
    steps: [
      { title: 'Choose the audio source', detail: 'Use the microphone for a room lecture or system audio for supported playback. Check the system permissions first.' },
      { title: 'Start and check the session', detail: 'Begin transcription and confirm that text appears as the lecture plays. Watch for unfamiliar scientific names.' },
      { title: 'Review the explanation', detail: 'Open the saved transcript when available. Compare the two processes with your course materials and correct any misheard terms.' },
    ],
    check: 'Background noise, overlapping speech and specialized vocabulary can reduce accuracy. Obtain any required permission before recording a lecture.',
  },
  'reference-files': {
    heading: 'Example with a course reference',
    situation: 'A short text-based course handout defines three methods for evaluating sources. You want to ask which method the handout recommends first.',
    steps: [
      { title: 'Attach the handout', detail: 'Add the supported document to a custom mode and confirm the relevant passage is within the extracted text.' },
      { title: 'Ask a focused question', detail: 'Select the mode and ask, “Which method does the handout recommend first, and why?”' },
      { title: 'Check the source', detail: 'Find the passage in the original handout and compare it with the answer. Ask a narrower follow-up if the answer misses the context.' },
    ],
    check: 'The extractor has per-file and combined text limits. Scanned PDFs and images may provide no usable text, and later passages can be omitted.',
  },
}
