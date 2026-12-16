import type { ExamSlug } from '../../src/lib/examDirectory.ts'

interface Problem {
  skill: string
  passage?: string
  prompt: string
  choices?: string[]
  answer: string
  solution: string[]
}

interface Guide {
  title: string
  intro: string
  format: string
  planTitle: string
  plan: [string, string][]
  problems: Problem[]
  sources: [string, string][]
  related: ExamSlug[]
}

export const guides: Record<ExamSlug, Guide> = {
  sat: {
    title: 'Digital SAT prep with math and reading practice',
    intro: 'A wrong SAT answer can come from a correct calculation applied to the wrong quantity. Use these three problems to practice naming what the question asks before choosing an answer.',
    format: 'The digital SAT gives you 64 minutes for Reading and Writing and 70 minutes for Math. Each section has two modules. Your work on the first module determines the difficulty mix in the second.',
    planTitle: 'Build an SAT error log from one module',
    plan: [
      ['Take a timed baseline', 'Use a Bluebook practice test. Immediately afterward, list the questions you guessed on as well as the ones you missed. A lucky guess deserves a second look.'],
      ['Name the first wrong step', 'For a math miss, write the two quantities and their units. For a reading miss, underline the words that support your choice. Record where your reasoning first diverged from the explanation.'],
      ['Change one detail and solve again', 'Reverse the direction of a percentage comparison or swap one word in an evidence choice. Predict how the answer changes, then do a fresh question on the same skill the next day.'],
    ],
    problems: [
      { skill: 'Linear equations', passage: 'A bike rental costs $14 for 2 hours and $26 for 5 hours. The price includes a fixed unlocking fee and a constant hourly rate.', prompt: 'What is the unlocking fee?', choices: ['$4', '$6', '$7', '$12'], answer: '$6', solution: ['The extra 3 hours cost $12, so the hourly rate is $4. Two hours account for $8 of the $14 bill, leaving a $6 fee.', 'Check the other row: $6 + 5 × $4 = $26. Dividing $14 by 2 would quietly assume there was no unlocking fee.'] },
      { skill: 'Evidence and inference', passage: 'During a month-long trial, a library moved one shelf of local history books beside its entrance. Loans from that shelf rose. Loans of local history books kept upstairs stayed about the same.', prompt: 'Which conclusion has the strongest support?', choices: ['Patrons read every book they borrowed.', 'All local history books became more popular.', 'Loans increased for the books moved to the entrance.', 'The entrance display will raise loans every month.'], answer: 'Loans increased for the books moved to the entrance.', solution: ['Match the group, outcome, and time period in each choice to the passage. The trial tracked loans of the moved books for one month.', 'Reading behavior, a genre-wide trend, and future effects would each require evidence the trial did not collect.'] },
      { skill: 'Percent comparisons', prompt: 'A club grows from 80 members to 100. By what percent would the new membership have to decrease to return to 80?', choices: ['16%', '20%', '25%', '80%'], answer: '20%', solution: ['Returning to 80 means losing 20 members. For the decrease, the starting population is 100, so 20 ÷ 100 = 0.20.', 'The earlier increase was 20 ÷ 80 = 25%. The change in people is the same size, but its denominator has changed.'] },
    ],
    sources: [['College Board’s digital SAT format', 'https://satsuite.collegeboard.org/sat/whats-on-the-test/structure'], ['Full-length practice in Bluebook', 'https://satsuite.collegeboard.org/practice/bluebook']],
    related: ['act', 'psat-nmsqt'],
  },
  act: {
    title: 'ACT prep for English, math, and reading',
    intro: 'In ACT practice, the fastest defensible answer often comes from a small piece of evidence: a subject and its verb, one equation, or a line in the passage. Try finding that evidence in each question below.',
    format: 'On the enhanced ACT, the composite score uses English, math, and reading. Science has a separate score when taken. For a school-day test, check which sections your school will administer.',
    planTitle: 'Find where your ACT time goes',
    plan: [
      ['Start with one official timed section', 'Mark the last question you reached comfortably. Separate questions you missed before that point from questions you rushed at the end. Those groups need different practice.'],
      ['Review with a different mark for each subject', 'In English, bracket interrupting phrases. In math, label the unknown before using numbers. In reading, put a line beside the smallest part of the passage that settles the question.'],
      ['Repeat the slowest passage or problem type', 'Solve a fresh set once without a clock. If you can explain each answer, try another set under the official section time. If you still miss the same skill, keep practicing it untimed.'],
    ],
    problems: [
      { skill: 'English • subject–verb agreement', passage: 'The box of spare lenses, along with two camera straps, ___ on the bottom shelf.', prompt: 'Which choice completes the sentence in standard English?', choices: ['belong', 'belongs', 'have belonged', 'were kept'], answer: 'belongs', solution: ['Set the phrases “of spare lenses” and “along with two camera straps” aside. The subject left behind is the singular noun “box.”', 'Read the short version aloud: “The box belongs on the bottom shelf.” The nearby plural nouns do not control the verb.'] },
      { skill: 'Math • systems of equations', prompt: 'A theater sells 40 tickets. Adult tickets are $12 and student tickets are $8. The total is $380. How many adult tickets were sold?', choices: ['10', '15', '20', '25'], answer: '15', solution: ['If all 40 tickets were student tickets, sales would total $320. Each adult ticket adds $4 above that baseline.', 'The extra $60 requires 60 ÷ 4 = 15 adult tickets. Check: 15 × $12 + 25 × $8 = $380.'] },
      { skill: 'Reading • purpose of a detail', passage: 'I had always drawn the river as a single blue line. At low tide, I walked its bank and saw channels threading between islands of mud. That evening I turned the map over and began again.', prompt: 'What does turning the map over suggest?', choices: ['The narrator has lost the route home.', 'The tide has erased the original drawing.', 'The narrator wants a simpler map.', 'A closer observation has changed the narrator’s understanding.'], answer: 'A closer observation has changed the narrator’s understanding.', solution: ['Track the sequence: simple drawing, unexpected complexity, fresh drawing. The final action responds to the observation.', 'The passage gives no evidence of damage or a lost route. A simpler map would reverse the direction of the discovery.'] },
    ],
    sources: [['How ACT calculates the composite', 'https://site.act.org/act-score-calculator'], ['Official ACT practice tests and timed sections', 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html'], ['ACT school-day testing information', 'https://www.act.org/content/act/en/products-and-services/state-and-district-solutions/act-info-for-examinees.html']],
    related: ['sat', 'psat-nmsqt'],
  },
  'psat-nmsqt': {
    title: 'PSAT/NMSQT prep for a first digital practice test',
    intro: 'Make your first PSAT practice session small enough to learn from. Try one language question and two math questions, then use the explanations to decide which skill to revisit before opening Bluebook.',
    format: 'The PSAT/NMSQT has 54 Reading and Writing questions in 64 minutes and 44 Math questions in 70 minutes. Completing a PSAT/NMSQT practice test in Bluebook also lets you rehearse how the modules work.',
    planTitle: 'Turn your first PSAT practice into a weekly routine',
    plan: [
      ['Learn the controls before timing yourself', 'Open the PSAT/NMSQT practice option in Bluebook. Try marking a question for review and returning to it within the module. Learn where to find the calculator before working on speed.'],
      ['Track one reading cue and one math cue', 'For transitions, write a two-word relationship such as “example follows.” For math, circle the whole in any fraction or percentage. Collect one example of each from your practice test.'],
      ['Revisit the same skill with fresh numbers', 'After a day, recreate the reasoning on paper. Change the survey size or the discount in the examples below, then solve a new official question to see whether the method transfers.'],
    ],
    problems: [
      { skill: 'Writing • transitions', passage: 'The school greenhouse needs warmth overnight. ___, barrels filled with water absorb heat during the day and release it after sunset.', prompt: 'Which transition best introduces the barrels as a response to the need?', choices: ['In contrast', 'To meet that need', 'Meanwhile, elsewhere', 'On the contrary'], answer: 'To meet that need', solution: ['The first sentence identifies a problem. The second explains how stored heat helps solve it. “To meet that need” makes that relationship explicit.', 'A contrast would signal that the sentences disagree. Here the second sentence advances the goal in the first.'] },
      { skill: 'Math • interpreting data', passage: 'Of 30 randomly chosen members of a school cycling club, 18 say they ride to school weekly.', prompt: 'Using the sample proportion, about how many of the club’s 150 members would you estimate ride weekly?', choices: ['18', '60', '90', '120'], answer: '90', solution: ['The sample share is 18 ÷ 30 = 0.60. Applying it to 150 club members gives 0.60 × 150 = 90.', 'That is an estimate for the group sampled. Extending it to the whole school would require a sample drawn from the whole school.'] },
      { skill: 'Math • reverse percentages', prompt: 'A backpack costs $36 after a 20% discount. What was the price before the discount?', choices: ['$40', '$43.20', '$45', '$48'], answer: '$45', solution: ['The sale price is 80% of the original. Write 0.80 × original = 36 and divide by 0.80 to get $45.', 'Check forward: 20% of $45 is $9, leaving $36. Adding 20% of $36 uses the smaller sale price as the base.'] },
    ],
    sources: [['College Board’s PSAT/NMSQT structure', 'https://satsuite.collegeboard.org/in-school-assessments/whats-on-the-test/psat-nmsqt/structure'], ['Practice with Bluebook', 'https://satsuite.collegeboard.org/practice/bluebook']],
    related: ['sat', 'act'],
  },

  'ap-calculus-ab': {
    title: 'AP Calculus AB prep with worked free-response practice',
    intro: 'A numerical answer can hide the most important step in calculus. Work these short prompts on paper, including units, sign changes, and the equation that connects your calculation to the question.',
    format: 'AP Calculus AB includes multiple-choice and free-response sections, with calculator and non-calculator parts. On the hybrid digital exam, you read the prompts in Bluebook and handwrite free-response solutions.',
    planTitle: 'Practice the written justification',
    plan: [
      ['Write the setup before touching the calculator', 'For accumulation, name the interval and the rate you are integrating. For an extremum, list the candidates. Give the reader a way to follow the calculation even if you make an arithmetic slip.'],
      ['Compare your response one line at a time', 'Try a released College Board free-response question, then use its scoring guidelines. Mark the first line where your work supplies the evidence for each point. Add any missing units, hypotheses, or conclusion.'],
      ['Redo a problem in another representation', 'Turn a velocity formula into a sign chart. Replace a smooth rate curve with a table and estimate its integral. Check which facts survive the change of representation and which become approximations.'],
    ],
    problems: [
      { skill: 'Derivative in context', prompt: 'A tank contains W(t) liters of water t minutes after noon. Interpret W′(8) = −1.5 in a sentence, including units.', answer: 'Eight minutes after noon, the amount of water is decreasing at an instantaneous rate of 1.5 liters per minute.', solution: ['W is measured in liters and t in minutes, so W′ has units of liters per minute. The negative sign gives the direction of change.', 'The statement describes a rate at one instant. It does not determine the tank’s volume at that instant or the exact loss over the next minute.'] },
      { skill: 'Net change and accumulation', prompt: 'A cart starts at position 7 meters. Its velocity is v(t) = 3t − 6 meters per second for 0 ≤ t ≤ 4. Find its position at t = 4 and its total distance traveled.', answer: 'Final position: 7 meters. Total distance: 12 meters.', solution: ['Velocity changes sign at t = 2. Over the first two seconds the signed area under v is a triangle of area −6 meters. Over the next two seconds the signed area is +6 meters.', 'Net change is zero, so the final position equals the initial 7 meters. For distance, add the magnitudes: 6 + 6 = 12 meters.'] },
      { skill: 'Absolute maximum on a closed interval', prompt: 'For f(x) = 6x − x² on [0, 5], find the absolute maximum value and justify your choice.', answer: 'The maximum value is 9, attained at x = 3.', solution: ['The polynomial is continuous on the closed interval. Its derivative, 6 − 2x, is zero at x = 3 and exists throughout the interval.', 'Compare all candidates: f(0) = 0, f(3) = 9, and f(5) = 5. The largest value is 9. Giving only the critical point would leave both endpoints unchecked.'] },
    ],
    sources: [['College Board’s AP Calculus AB exam overview', 'https://apstudents.collegeboard.org/courses/ap-calculus-ab/assessment'], ['Released calculus questions and scoring guidelines', 'https://apcentral.collegeboard.org/courses/ap-calculus-ab/exam/past-exam-questions']],
    related: ['ap-statistics', 'sat'],
  },
  'ap-statistics': {
    title: 'AP Statistics prep for inference and data interpretation',
    intro: 'Start each statistics answer by naming the group you can make a claim about. These problems ask you to defend an experimental conclusion, interpret an interval, and choose a denominator.',
    format: 'AP Statistics combines multiple-choice questions with written free responses. The exam asks you to select and apply methods and explain conclusions in context. Use the current College Board overview alongside any older released questions.',
    planTitle: 'Build stronger statistical conclusions',
    plan: [
      ['Draw the study before you calculate', 'Sketch who was eligible, who entered the study, and how groups were formed. Label any random selection and random assignment separately. Those labels determine which conclusions you can defend.'],
      ['Write the final sentence in context', 'After a probability or interval calculation, write a sentence naming the population, variable, and units. If the quantity is conditional, state the condition before giving the number.'],
      ['Score a released written response', 'Compare your own response with a released scoring guideline and a scored student sample. Identify one phrase that earns credit for interpretation, then rewrite it for a different population.'],
    ],
    problems: [
      { skill: 'Study design • scope of inference', prompt: 'Forty volunteers are randomly assigned to study with music or in silence. The same quiz follows. If a statistically convincing difference appears, which conclusion is best supported?', choices: ['Music affects every student in the district.', 'The assigned study conditions can explain a difference for these volunteers.', 'Volunteering guarantees representative groups.', 'Random assignment rules out all chance variation.'], answer: 'The assigned study conditions can explain a difference for these volunteers.', solution: ['Random assignment provides a basis for comparing the two study conditions as a cause of a difference. All volunteers followed the same quiz procedure.', 'The volunteers were not randomly sampled from the district, so district-wide generalization needs separate evidence. Random assignment also leaves room for chance variation.'] },
      { skill: 'Interpreting a confidence interval', prompt: 'A random sample yields a 95% confidence interval of 42 to 48 minutes for the mean commute of all campus employees. Interpret the interval.', answer: 'We are 95% confident that the mean commute for all campus employees is between 42 and 48 minutes.', solution: ['Name the population parameter: the average commute of all campus employees. The endpoints estimate that single unknown mean.', 'The 95% confidence level describes the long-run coverage of intervals from this procedure. It does not describe the percentage of individual employees whose commutes fall inside this interval.'] },
      { skill: 'Conditional proportions', prompt: 'Of 80 commuters arriving by bus, 12 arrived late. Of 120 arriving by train, 15 arrived late. Which group had the higher observed late-arrival rate?', choices: ['Bus riders', 'Train riders', 'Both rates were equal', 'The rates cannot be compared'], answer: 'Bus riders', solution: ['Condition on how each person traveled. The bus rate is 12 ÷ 80 = 15%. The train rate is 15 ÷ 120 = 12.5%.', 'More train riders were late by count, but bus riders had the larger proportion. This comparison alone cannot establish that the travel mode caused lateness.'] },
    ],
    sources: [['College Board’s current AP Statistics exam overview', 'https://apstudents.collegeboard.org/courses/ap-statistics/assessment'], ['Released statistics questions and scoring guidelines', 'https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions']],
    related: ['ap-calculus-ab', 'gre'],
  },
  gre: {
    title: 'GRE General Test prep for quant, verbal, and writing',
    intro: 'Try one task from each GRE measure. Test whether a comparison holds for every allowed value, use a contrast clue to supply a word, and sketch an argument with a genuine exception.',
    format: 'The GRE General Test starts with a 30-minute Analyze an Issue writing task, followed by two Verbal Reasoning and two Quantitative Reasoning sections. ETS lists about 1 hour and 58 minutes of total testing time.',
    planTitle: 'Divide GRE study time by reasoning task',
    plan: [
      ['Take a POWERPREP baseline', 'Use the ETS practice environment to see the question formats. For each quant miss, mark whether the issue was a constraint, a calculation, or a comparison. For verbal, save the clue that decided the answer.'],
      ['Practice cases and predictions', 'For a quantitative comparison with a variable, try an allowed negative, fraction, or boundary value. For text completion, cover the choices until you can predict the meaning of the blank.'],
      ['Draft one timed issue response', 'Spend the first few minutes choosing a position and a serious objection. Use a concrete example to develop each point. At the end, check whether the conclusion still matches the conditions in your thesis.'],
    ],
    problems: [
      { skill: 'Quantitative comparison', passage: 'x is a real number greater than 1. Quantity A is x² − x. Quantity B is x.', prompt: 'Which relationship follows from the information given?', choices: ['A is always greater.', 'B is always greater.', 'The quantities are always equal.', 'The relationship cannot be determined.'], answer: 'The relationship cannot be determined.', solution: ['Subtract B from A to get x² − 2x = x(x − 2). Since x is positive, the sign depends on x − 2.', 'At x = 1.5, A is smaller. At x = 2 they are equal, and at x = 3 A is larger. All three examples obey the original condition.'] },
      { skill: 'Verbal reasoning • text completion', prompt: 'The first draft was expansive, but the editor’s revision was strikingly ___, fitting the entire argument into two paragraphs.', choices: ['tentative', 'concise', 'ornate', 'digressive', 'equivocal'], answer: 'concise', solution: ['“But” signals a contrast with expansive. Two paragraphs give a second clue about length. Predict “brief” before checking the choices.', '“Tentative” and “equivocal” concern certainty. The sentence gives no reason to doubt the editor’s confidence.'] },
      { skill: 'Analytical writing • planning an issue essay', prompt: 'Consider the claim “A city should devote all of its arts budget to free public events.” Sketch a qualified position, one example, and a counterargument.', answer: 'One possible position: fund free events first, while reserving some money for projects that need sustained support.', solution: ['For access, develop an example of an outdoor performance that people can attend without buying a ticket. Explain how that supports public spending.', 'Address the word “all.” A neighborhood rehearsal space may need ongoing support even when no free event takes place. Weigh that trade-off to justify the condition in your thesis. Other positions can also work.'] },
    ],
    sources: [['ETS guide to GRE test structure', 'https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html'], ['ETS POWERPREP practice tests', 'https://www.ets.org/gre/test-takers/general-test/prepare/powerprep.html']],
    related: ['ap-statistics', 'sat'],
  },
  teas: {
    title: 'ATI TEAS prep for nursing school admissions',
    intro: 'On a TEAS practice set, a missed unit or a skipped instruction can change an otherwise sound answer. Try a measurement problem, an anatomy sequence, and a short reading task, then choose a section to review.',
    format: 'ATI lists 170 questions across Reading, Math, Science, and English and Language Usage. The four sections have separate time limits totaling 209 minutes. Check the requirements and testing arrangements for your own program.',
    planTitle: 'Study across the four TEAS sections',
    plan: [
      ['Map your misses to the ATI outline', 'Use ATI’s section descriptions to sort your misses. Keep anatomy separate from scientific reasoning, and measurement separate from algebra, so that “review science” or “review math” becomes a specific task.'],
      ['Build a two-sided recall sheet', 'On one side, write a unit conversion or the first step in a body-system sequence. On the other, work the conversion with units or trace the full sequence. Cover the answer and reproduce it the next day.'],
      ['Alternate passage work and language editing', 'For reading, underline the line that settles a question. For English and Language Usage, edit one sentence and name the rule behind your change. Do a timed set in the section where that explanation is hardest.'],
    ],
    problems: [
      { skill: 'Math • measurement', prompt: 'A lab drawer holds six bottles, each containing 250 milliliters of distilled water. What is the total volume in liters?', choices: ['0.15 L', '1.5 L', '15 L', '150 L'], answer: '1.5 L', solution: ['Multiply 6 × 250 to get 1,500 milliliters. Divide by 1,000 milliliters per liter to get 1.5 liters.', 'Check the scale another way: each bottle holds a quarter of a liter, and six quarters make one and a half.'] },
      { skill: 'Science • anatomy and physiology', prompt: 'Blood returning from the body enters the right atrium. Which sequence traces its next steps toward the lungs?', choices: ['Left atrium → aorta → lungs', 'Right ventricle → pulmonary artery → lungs', 'Left ventricle → pulmonary vein → lungs', 'Pulmonary vein → right ventricle → lungs'], answer: 'Right ventricle → pulmonary artery → lungs', solution: ['Blood moves from the right atrium into the right ventricle. The ventricle pumps it into the pulmonary arteries, which carry it to the lungs.', 'Arteries carry blood away from the heart. In this circuit the pulmonary arteries carry oxygen-poor blood, so memorizing arteries by oxygen content would give the wrong answer.'] },
      { skill: 'Reading • following a procedure', passage: 'Reserve a study room online. After you receive the confirmation message, bring your student ID to the desk. The desk issues a key only after checking the confirmation and ID.', prompt: 'A student has made the reservation but has no confirmation yet. Which step needs to happen before a key can be issued?', choices: ['Return a previous key.', 'Pay a reservation fee.', 'Receive confirmation and present it with student ID.', 'Make a second reservation in person.'], answer: 'Receive confirmation and present it with student ID.', solution: ['Read “after” and “only after” as sequence markers. Reserving the room starts the process. Confirmation and an ID check are both prerequisites for the key.', 'A fee, a returned key, and a second reservation are plausible policies at some desks, but none appears in these instructions.'] },
    ],
    sources: [['ATI TEAS exam details and subject breakdown', 'https://www.atitesting.com/teas/exam-details']],
    related: ['act', 'sat'],
  },
}
