import assert from 'node:assert/strict'
import test from 'node:test'

import PROJECTS from '../../data/projects.ts'
import { APPS, appForPath, specFor } from './apps.ts'
import { focusedWin, initialState, reducer } from './state.ts'

test('desktop shortcuts and games open the same app on a direct visit', () => {
  for (const [id, spec] of Object.entries(APPS)) {
    if (!spec.path) continue
    assert.equal(focusedWin(initialState(spec.path)).id, id, spec.path)
  }
  assert.equal(appForPath('/missing'), null)
})

test('each shareable project URL round-trips to one named window', () => {
  const paths = new Set()
  for (const project of PROJECTS) {
    const id = 'project:' + project.slug
    const spec = specFor(id, [], null)
    assert.equal(spec.title, project.name)
    assert.equal(spec.path, '/work/' + project.slug)
    assert.equal(focusedWin(initialState(spec.path)).id, id)
    paths.add(spec.path)
  }
  assert.equal(paths.size, PROJECTS.length)
  assert.equal(appForPath('/work/not-a-project'), null)
})

test('returning to an existing project restores its placement without duplicating it', () => {
  const id = 'project:sitefs'
  const rect = { x: 32, y: 22, w: 600, h: 440 }
  let state = reducer(initialState('/work'), { type: 'open', id, rect })
  state = reducer(state, { type: 'minimize', id })
  assert.equal(focusedWin(state).id, 'projects')
  state = reducer(state, { type: 'open', id })
  assert.equal(state.wins.length, 2)
  const { x, y, w, h, minimized } = focusedWin(state)
  assert.equal(minimized, false)
  assert.deepEqual({ x, y, w, h }, rect)
})

test('the reader can reopen a post after returning to the previous window', () => {
  const direct = initialState('/blog/sitefs')
  assert.equal(direct.postSlug, 'sitefs')
  let state = initialState('/work/sitefs')
  for (let i = 0; i < 2; i++) {
    state = reducer(state, { type: 'post', slug: direct.postSlug })
    state = reducer(state, { type: 'open', id: 'post' })
    assert.equal(focusedWin(state).id, 'post')
    assert.equal(state.postSlug, 'sitefs')
    state = reducer(state, { type: 'close', id: 'post' })
    assert.equal(focusedWin(state).id, 'project:sitefs')
  }
})
