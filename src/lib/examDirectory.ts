export const examDirectory = [
  { slug: 'sat', name: 'SAT', group: 'College readiness', summary: 'Translate a fare table into an equation, weigh evidence, and compare percentages.' },
  { slug: 'act', name: 'ACT', group: 'College readiness', summary: 'Edit a sentence in context, model a ticket sale, and trace a claim back to a passage.' },
  { slug: 'psat-nmsqt', name: 'PSAT/NMSQT', group: 'College readiness', summary: 'Practice transitions, interpret a survey, and work backward from a discount.' },
  { slug: 'ap-calculus-ab', name: 'AP Calculus AB', group: 'Advanced Placement', summary: 'Connect a derivative to its units, find net change, and justify a maximum.' },
  { slug: 'ap-statistics', name: 'AP Statistics', group: 'Advanced Placement', summary: 'Distinguish sampling from assignment, interpret an interval, and compare conditional rates.' },
  { slug: 'gre', name: 'GRE General Test', group: 'Graduate admissions', summary: 'Test a quantitative comparison, infer a missing word, and outline an issue essay.' },
  { slug: 'teas', name: 'ATI TEAS', group: 'Nursing admissions', summary: 'Convert measurements, trace blood flow, and read a set of instructions precisely.' },
] as const

export type ExamSlug = typeof examDirectory[number]['slug']
export const examGroups = [...new Set(examDirectory.map(exam => exam.group))]
export const prepPath = (slug?: ExamSlug) => slug ? `/test-prep/${slug}` : '/test-prep'
