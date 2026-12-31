#!/usr/bin/env node
/**
 * Syncs profile.yaml (SSOT) into src/data/profile.generated.json at build/dev time.
 *
 * Resolution order:
 *   1. PROFILE_YAML_PATH env var (explicit override)
 *   2. Local sibling repo ../colin-woon/profile.yaml (fast local dev)
 *   3. Public raw GitHub URL (CI / GitHub Actions)
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { load as parseYaml } from 'js-yaml'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const outPath = path.join(repoRoot, 'src', 'data', 'profile.generated.json')
const rawOutPath = path.join(repoRoot, 'src', 'data', 'profile.generated.yaml')

const DEFAULT_RAW_URL =
  'https://raw.githubusercontent.com/colin-woon/colin-woon/main/profile.yaml'
const LOCAL_SIBLING_PATH = path.resolve(repoRoot, '..', 'colin-woon', 'profile.yaml')

async function loadYamlText() {
  const envPath = process.env.PROFILE_YAML_PATH
  if (envPath) {
    console.log(`[sync-profile] Reading from PROFILE_YAML_PATH: ${envPath}`)
    return fs.readFileSync(envPath, 'utf8')
  }

  if (fs.existsSync(LOCAL_SIBLING_PATH)) {
    console.log(`[sync-profile] Reading local SSOT: ${LOCAL_SIBLING_PATH}`)
    return fs.readFileSync(LOCAL_SIBLING_PATH, 'utf8')
  }

  const url = process.env.PROFILE_YAML_URL || DEFAULT_RAW_URL
  console.log(`[sync-profile] Fetching remote SSOT: ${url}`)
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`)
  }
  return res.text()
}

async function main() {
  const rawYaml = await loadYamlText()
  const parsed = parseYaml(rawYaml)

  if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
    throw new Error('Invalid profile.yaml: missing top-level "profile" section')
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8')
  fs.writeFileSync(rawOutPath, rawYaml, 'utf8')
  console.log(`[sync-profile] Wrote ${path.relative(repoRoot, outPath)}`)
  console.log(`[sync-profile] Wrote ${path.relative(repoRoot, rawOutPath)}`)
}

main().catch((err) => {
  console.error('[sync-profile] Error:', err)
  process.exit(1)
})
