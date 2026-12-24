import { readFileSync } from 'node:fs'

const repository = 'jonime/role-dealer'
const statuses = new Map([
  ['backlog', 'Backlog'],
  ['todo', 'Todo'],
  ['in-progress', 'In progress'],
  ['in-review', 'In review'],
  ['done', 'Done'],
])

const lookup = `query($number: Int!) {
  user(login: "jonime") {
    projectV2(number: 2) {
      id
      field(name: "Status") {
        ... on ProjectV2SingleSelectField { id options { id name } }
      }
    }
  }
  repository(owner: "jonime", name: "role-dealer") {
    issue(number: $number) {
      projectItems(first: 100) { nodes { id isArchived project { id } } }
    }
  }
}`

const update = `mutation($input: UpdateProjectV2ItemFieldValueInput!) {
  updateProjectV2ItemFieldValue(input: $input) { projectV2Item { id } }
}`

async function api(path, token, body) {
  if (!token) throw new Error('Missing GitHub token. Check the GH_PROJECT_TOKEN Actions secret.')
  const response = await fetch('https://api.github.com/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error(`GitHub ${path} returned HTTP ${response.status}`)
  const result = await response.json()
  if (result.errors?.length) throw new Error(result.errors[0].message)
  return result
}

async function setStatus(number, status, graphql) {
  const { user, repository } = await graphql(lookup, { number })
  const project = user.projectV2
  const option = project.field?.options?.find(o => o.name === status)
  if (!option) throw new Error('Missing Status option for ' + status)
  const item = repository.issue.projectItems.nodes.find(i => i.project.id === project.id && !i.isArchived)
  if (!item) throw new Error('Add or restore this issue in the Role Dealer project first.')

  const result = await graphql(update, {
    input: { projectId: project.id, itemId: item.id, fieldId: project.field.id, value: { singleSelectOptionId: option.id } },
  })
  if (result.updateProjectV2ItemFieldValue?.projectV2Item?.id !== item.id) {
    throw new Error('GitHub did not confirm the project update.')
  }
}

export async function handle(event, env = process.env) {
  const { issue, comment } = event
  if (event.action !== 'created' || issue.pull_request || comment.user.type !== 'User' ||
      event.repository.full_name !== repository) return

  const lines = comment.body.trimEnd().split(/\r?\n/)
  const command = lines.at(-1)
  if (!/^\/status(?:\s|$)/.test(command)) return

  const repo = (path, body) => api(`repos/${repository}/${path}`, env.GITHUB_TOKEN, body)
  const react = content => repo(`issues/comments/${comment.id}/reactions`, { content })
  try {
    const { role_name } = await repo(`collaborators/${encodeURIComponent(comment.user.login)}/permission`)
    if (!['admin', 'maintain'].includes(role_name)) return await react('-1')

    const status = statuses.get(command.match(/^\/status[ \t]+([a-z-]+)$/)?.[1])
    if (!status || lines.slice(0, -1).some(line => /^\/status(?:\s|$)/.test(line))) {
      throw new Error('Use exactly one valid /status command on the final line.')
    }
    await setStatus(issue.number, status, async (query, variables) =>
      (await api('graphql', env.GH_PROJECT_TOKEN, { query, variables })).data)
  } catch (error) {
    await react('-1')
    throw error
  }
  await react('+1')
}

if (import.meta.main) {
  await handle(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')))
}
