import '../lib/seoNavbarBehavior'

for (const question of document.querySelectorAll<HTMLFieldSetElement>('fieldset[data-answer]')) {
  question.addEventListener('change', event => {
    if (!(event.target instanceof HTMLInputElement)) return
    const feedback = question.querySelector<HTMLElement>('[role="status"]')
    if (!feedback) return
    const correct = event.target.value === question.dataset.answer
    feedback.dataset.correct = String(correct)
    feedback.textContent = correct ? 'Correct. Open the worked answer to compare methods.' : 'Try another choice or open the worked answer for an explanation.'
  })
}
