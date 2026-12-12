import assert from 'node:assert/strict'
import test from 'node:test'
import { search } from './searchRanking.ts'

test('résumé wins over related actions with or without accents', () => {
  const resume = { title: 'Résumé' }
  const linkedin = { title: 'Open LinkedIn', keywords: 'resume cv career' }
  const entries = [linkedin, resume]
  for (const query of [
    'RESUME',
    'résumé',
    '  resume  ',
    're\u0301sume\u0301',
  ]) {
    assert.equal(search(entries, query)[0], resume)
  }
})

test('exact matches, prefixes, substrings, keywords, and abbreviations rank in order', () => {
  const results = search(
    [
      { title: 'Garden tools UI' },
      { title: 'Shell', detail: 'gtui' },
      { title: 'My GTUI' },
      { title: 'GTUI project' },
      { title: 'gtui' },
      { title: 'Other' },
    ],
    'gtui',
  )
  assert.deepEqual(
    results.map((r) => r.title),
    ['gtui', 'GTUI project', 'My GTUI', 'Shell', 'Garden tools UI'],
  )
})

test('abbreviations retain letter order and can match project names', () => {
  const entries = [{ title: 'GSuiteTUI' }]
  assert.deepEqual(search(entries, 'gtui'), entries)
  assert.deepEqual(search(entries, 'tugi'), [])
  assert.deepEqual(search(entries, '  '), [])
})
