#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { POLICY_FILENAME, readPolicy, writePolicy } from '../policy.js'

const [command, profileDir = process.cwd(), policyFile] = process.argv.slice(2)
if (command === 'show') {
  console.log(JSON.stringify(await readPolicy(profileDir), null, 2))
} else if (command === 'set' && policyFile) {
  const policy = JSON.parse(await readFile(resolve(policyFile), 'utf8'))
  console.log(await writePolicy(profileDir, policy))
} else {
  console.error(`Usage: dsh-plugin-governor show <profile-dir> | set <profile-dir> <policy.json>\nState file: ${POLICY_FILENAME}`)
  process.exitCode = 2
}
