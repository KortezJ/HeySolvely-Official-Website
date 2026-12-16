import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { examDirectory, prepPath } from '../src/lib/examDirectory.ts'
import { SITE_URL } from '../src/lib/siteUrl.ts'
import { guides } from '../build/test-prep/guides.ts'

test('every published guide is discoverable in the sitemap and directory', () => {
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(match => match[1]).filter(url => url.startsWith(SITE_URL + '/test-prep'))
  const expected = [prepPath(), ...examDirectory.map(exam => prepPath(exam.slug))]
  assert.deepEqual(listed.sort(), expected.map(path => SITE_URL + path).sort())
})

test('every practice question has a worked answer and a valid answer key', () => {
  for (const { slug } of examDirectory) {
    const guide = guides[slug]
    assert.ok(guide.problems.length && guide.sources.length && guide.plan.length, slug)
    for (const problem of guide.problems) {
      assert.ok(problem.answer && problem.solution.length, problem.prompt)
      if (problem.choices) {
        assert.ok(problem.choices.length > 1, problem.prompt)
        assert.equal(problem.choices.filter(choice => choice === problem.answer).length, 1, problem.prompt)
      }
    }
  }
})
