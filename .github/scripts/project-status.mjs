import { readFileSync } from 'node:fs'

const repository = 'jonime/role-dealer'
const statuses = new Map([
  ['backlog', 'Backlog'],
  ['todo', 'Todo'],
  ['in-progress', 'In progress'],
  ['in-review', 'In review'],
  ['done', 'Done'],
])

async function api(path, token, method, body) {
  if (!token) throw new Error('Missing GITHUB_TOKEN.')
  const response = await fetch(`https://api.github.com/repos/${repository}/${path}`, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error(`GitHub ${path} returned HTTP ${response.status}`)
  return response.json()
}

async function setStatus(number, status, repo) {
  const path = `issues/${number}`
  const issue = await repo(path)
  // GitHub can implicitly close or reopen an issue when its status changes.
  if (status === 'Done' ? issue.state_reason !== 'completed' : issue.state !== 'open') {
    throw new Error('Close as completed or reopen the issue separately before changing its status.')
  }
  if (issue.status?.name === status) return

  const updated = await repo(path, 'PATCH', { status })
  if (updated.status?.name !== status) {
    throw new Error(`GitHub did not confirm issue status ${status}.`)
  }
}

export async function handle(event, env = process.env) {
  const { issue, comment } = event
  if (event.action !== 'created' || issue.pull_request || comment.user.type !== 'User' ||
      event.repository.full_name !== repository) return

  const lines = comment.body.trimEnd().split(/\r?\n/)
  const command = lines.at(-1)
  if (!/^\/status(?:\s|$)/.test(command)) return

  const repo = (path, method = 'GET', body) => api(path, env.GITHUB_TOKEN, method, body)
  const react = content => repo(`issues/comments/${comment.id}/reactions`, 'POST', { content })
  try {
    const { role_name } = await repo(`collaborators/${encodeURIComponent(comment.user.login)}/permission`)
    if (!['admin', 'maintain'].includes(role_name)) return await react('-1')

    const status = statuses.get(command.match(/^\/status[ \t]+([a-z-]+)$/)?.[1])
    if (!status || lines.slice(0, -1).some(line => /^\/status(?:\s|$)/.test(line))) {
      throw new Error('Use exactly one valid /status command on the final line.')
    }
    await setStatus(issue.number, status, repo)
  } catch (error) {
    await react('-1')
    throw error
  }
  await react('+1')
}

if (import.meta.main) {
  await handle(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')))
}
