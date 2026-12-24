import assert from 'node:assert/strict'
import test from 'node:test'
import { handle } from './project-status.mjs'

function fixture(t) {
  const event = {
    action: 'created',
    repository: { full_name: 'jonime/role-dealer' },
    issue: { number: 40 },
    comment: { id: 123, user: { type: 'User', login: 'alice' }, body: '/status todo' },
  }
  const env = { GITHUB_TOKEN: 'repo' }
  const calls = { reactions: [], writes: [], reads: [], permissions: [] }
  const config = { role: 'maintain', issue: { state: 'open', status: null } }
  t.mock.method(globalThis, 'fetch', async (url, { method, headers, body }) => {
    const data = body && JSON.parse(body)
    assert.equal(headers.Authorization, 'Bearer repo')
    const repo = 'https://api.github.com/repos/jonime/role-dealer/'
    if (url === repo + 'issues/40') {
      if (method === 'GET') {
        calls.reads.push(url)
        return Response.json(config.issue)
      }
      assert.equal(method, 'PATCH')
      calls.writes.push(data)
      return Response.json(config.result ?? { status: { name: data.status } }, { status: config.code ?? 200 })
    }
    if (url === repo + 'collaborators/alice/permission') {
      calls.permissions.push(config.role)
      return Response.json({ role_name: config.role })
    }
    assert.equal(url, repo + 'issues/comments/123/reactions')
    assert.equal(method, 'POST')
    calls.reactions.push(data.content)
    return Response.json({})
  })
  return { event, env, config, calls, run: () => handle(event, env) }
}

for (const status of ['Backlog', 'Todo', 'In progress', 'In review', 'Done']) {
  test('sets issue status to ' + status, async t => {
    const { event, config, calls, run } = fixture(t)
    if (status === 'Todo') config.role = 'admin'
    if (status === 'Done') config.issue = { state: 'closed', state_reason: 'completed' }
    if (status === 'In progress') config.issue.status = { name: 'Todo' }
    event.comment.body = 'Acceptance criteria recorded.\r\n\r\n/status ' +
      status.toLowerCase().replace(' ', '-') + '\r\n'
    await run()
    assert.equal(calls.reads.length, 1)
    assert.deepEqual(calls.writes, [{ status }])
    assert.deepEqual(calls.reactions, ['+1'])
  })
}

test('ignores edits, PRs, bots, other repositories and examples', async t => {
  for (const change of [
    e => { e.action = 'edited' },
    e => { e.issue.pull_request = {} },
    e => { e.comment.user.type = 'Bot' },
    e => { e.repository.full_name = 'other/repo' },
    e => { e.comment.body = '> /status done' },
    e => { e.comment.body = '/status todo\nMore text' },
  ]) {
    const { event, run, calls } = fixture(t)
    change(event)
    await run()
    assert.deepEqual(calls, { reactions: [], writes: [], reads: [], permissions: [] })
  }
})

test('denies users without maintain or admin before reading the issue', async t => {
  const { config, run, calls } = fixture(t)
  config.role = 'write'
  await run()
  assert.deepEqual(calls.reads, [])
  assert.deepEqual(calls.reactions, ['-1'])
})

test('rejects unknown, ambiguous and malformed commands', async t => {
  const { event, run, calls } = fixture(t)
  for (const body of ['/status unknown', '/status todo\n/status done', '/status todo; echo hello']) {
    event.comment.body = body
    await assert.rejects(run, /valid \/status/)
  }
  assert.deepEqual(calls.reads, [])
  assert.deepEqual(calls.reactions, ['-1', '-1', '-1'])
})

test('does not close, reopen or change a closure reason', async t => {
  const { event, config, calls, run } = fixture(t)
  event.comment.body = '/status done'
  await assert.rejects(run, /separately/)
  config.issue = { state: 'closed', state_reason: 'not_planned' }
  await assert.rejects(run, /separately/)
  event.comment.body = '/status in-progress'
  await assert.rejects(run, /separately/)
  assert.deepEqual(calls.writes, [])
  assert.deepEqual(calls.reactions, ['-1', '-1', '-1'])
})

test('accepts a matching status without writing', async t => {
  const { config, calls, run } = fixture(t)
  config.issue.status = { name: 'Todo' }
  await run()
  assert.deepEqual(calls.writes, [])
  assert.deepEqual(calls.reactions, ['+1'])
})

test('rejects ignored, mismatched and forbidden updates', async t => {
  const { config, calls, run } = fixture(t)
  config.result = { status: null }
  await assert.rejects(run, /did not confirm/)
  config.result = { status: { name: 'Backlog' } }
  await assert.rejects(run, /did not confirm/)
  config.code = 403
  await assert.rejects(run, /HTTP 403/)
  assert.deepEqual(calls.reactions, ['-1', '-1', '-1'])
})
