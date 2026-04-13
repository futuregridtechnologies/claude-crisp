import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { install } from '../src/commands/install.js'
import { MARKER_START_PREFIX, MARKER_END } from '../src/lib/injection.js'

async function tempDir() {
  return mkdtemp(join(tmpdir(), 'claude-crisp-'))
}

test('install creates file and injects block when file does not exist', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, '.claude', 'CLAUDE.md')
    await install(file)
    const content = await readFile(file, 'utf8')
    assert.ok(content.includes(MARKER_START_PREFIX))
    assert.ok(content.includes(MARKER_END))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('install is idempotent — running twice does not duplicate the block', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await install(file)
    await install(file)
    const content = await readFile(file, 'utf8')
    const count = (content.match(/<!-- claude-crisp:start/g) ?? []).length
    assert.equal(count, 1)
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('install appends after existing content with blank line separator', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await writeFile(file, '# My Rules\n\nKeep this.\n', 'utf8')
    await install(file)
    const content = await readFile(file, 'utf8')
    assert.ok(content.startsWith('# My Rules'))
    assert.ok(content.includes('<!-- claude-crisp:start'))
    // Blank line separator should exist between existing content and injected block
    assert.ok(content.includes('Keep this.\n\n<!-- claude-crisp:start'))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('install --force replaces existing block and keeps it as a single block', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await install(file)
    await install(file, { force: true })
    const content = await readFile(file, 'utf8')
    const count = (content.match(/<!-- claude-crisp:start/g) ?? []).length
    assert.equal(count, 1)
  } finally {
    await rm(dir, { recursive: true })
  }
})
