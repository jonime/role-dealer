import assert from 'node:assert/strict'
import test from 'node:test'
import { handle } from './project-status.mjs'

const options = ['Backlog', 'Todo', 'In progress', 'In review', 'Done'].map(name => ({ name, id: name + '-id' }))

function fixture(t) {
  const event = {
    action: 'created',
    repository: { full_name: 'jonime/role-dealer' },
    issue: { number: 40 },
    comment: { id: 123, user: { type: 'User', login: 'alice' }, body: '/status todo' },
  }
  const env = { GITHUB_TOKEN: 'repo', GH_PROJECT_TOKEN: 'project' }
  const items = [{ project: { id: 'other' } }, { id: 'item', project: { id: 'board' } }]
  const calls = { reactions: [], writes: [], reads: [], permissions: [] }
  const config = { role: 'maintain', items, options }
  t.mock.method(globalThis, 'fetch', async (url, { headers, body }) => {
    const data = body && JSON.parse(body)
    if (url === 'https://api.github.com/graphql') {
      assert.equal(headers.Authorization, 'Bearer project')
      if (data.query.startsWith('query')) {
        calls.reads.push(data.variables)
        return Response.json({ data: {
          user: { projectV2: { id: 'board', field: { id: 'field', options: config.options } } },
          repository: { issue: { projectItems: { nodes: items } } },
        } })
      }
      calls.writes.push(data.variables.input)
      return Response.json(config.failure ?? { data: {
        updateProjectV2ItemFieldValue: { projectV2Item: { id: 'item' } },
      } })
    }
    assert.equal(headers.Authorization, 'Bearer repo')
    const repo = 'https://api.github.com/repos/jonime/role-dealer/'
    if (url === repo + 'collaborators/alice/permission') {
      calls.permissions.push(config.role)
      return Response.json({ role_name: config.role })
    }
    assert.equal(url, repo + 'issues/comments/123/reactions')
    calls.reactions.push(data.content)
    return Response.json({})
  })
  return { event, env, config, calls, run: () => handle(event, env) }
}

for (const option of options) {
  test('sets ' + option.name + ' on the matching project only', async t => {
    const { event, config, calls, run } = fixture(t)
    if (option.name === 'Todo') config.role = 'admin'
    event.comment.body = 'Acceptance criteria recorded.\r\n\r\n/status ' +
      option.name.toLowerCase().replace(' ', '-') + '\r\n'
    await run()
    assert.deepEqual(calls.reads, [{ number: 40 }])
    assert.deepEqual(calls.writes, [{
      projectId: 'board', itemId: 'item', fieldId: 'field', value: { singleSelectOptionId: option.id },
    }])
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

test('denies users without maintain or admin before using the Projects token', async t => {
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

test('fails safely on missing configuration, archived items and GraphQL errors', async t => {
  const { env, config, run, calls } = fixture(t)
  delete env.GH_PROJECT_TOKEN
  await assert.rejects(run, /GH_PROJECT_TOKEN/)
  env.GH_PROJECT_TOKEN = 'project'
  config.options = []
  await assert.rejects(run, /Missing Status/)
  config.options = options
  config.items[1].isArchived = true
  await assert.rejects(run, /restore/)
  assert.deepEqual(calls.writes, [])
  config.items[1].isArchived = false
  config.failure = { errors: [{ message: 'Forbidden' }] }
  await assert.rejects(run, /Forbidden/)
  assert.deepEqual(calls.reactions, ['-1', '-1', '-1', '-1'])
})
