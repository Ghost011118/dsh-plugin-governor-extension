import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

export const POLICY_FILENAME = 'plugin-governor-policy.json'

export function validatePolicy(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('policy must be an object')
  const ids = (field) => {
    const input = value[field]
    if (input === undefined) return undefined
    if (!Array.isArray(input) || input.some(id => typeof id !== 'string' || id.length === 0)) throw new Error(`${field} must be an array of non-empty strings`)
    return [...new Set(input)]
  }
  const whitelist = ids('whitelist')
  const deny = ids('deny')
  if (whitelist && deny && whitelist.some(id => deny.includes(id))) throw new Error('a white-listed entry cannot also be denied')
  const priorities = value.priorities
  if (priorities !== undefined && (priorities === null || typeof priorities !== 'object' || Array.isArray(priorities)
    || Object.entries(priorities).some(([id, priority]) => !id || !Number.isInteger(priority) || priority < 0 || priority > 3))) {
    throw new Error('priorities must map entry ids to P0 through P3')
  }
  const exclusive = value.exclusive
  if (exclusive !== undefined && (!Array.isArray(exclusive) || exclusive.some(group => !Array.isArray(group) || group.length < 2 || group.some(id => typeof id !== 'string' || !id)))) {
    throw new Error('exclusive must contain groups of at least two entry ids')
  }
  return {
    ...(value.allow === undefined ? {} : { allow: ids('allow') }),
    ...(whitelist === undefined ? {} : { whitelist }),
    ...(deny === undefined ? {} : { deny }),
    ...(priorities === undefined ? {} : { priorities }),
    ...(exclusive === undefined ? {} : { exclusive: exclusive.map(group => [...new Set(group)]) }),
  }
}

export async function readPolicy(profileDir) {
  try { return validatePolicy(JSON.parse(await readFile(join(profileDir, POLICY_FILENAME), 'utf8'))) } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw error
  }
}

export async function writePolicy(profileDir, policy) {
  const target = join(profileDir, POLICY_FILENAME)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(validatePolicy(policy), null, 2)}\n`, 'utf8')
  return target
}
