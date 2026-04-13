import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile, readdir } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { install } from '../src/commands/install.js'
import { remove } from '../src/commands/remove.js'

async function tempDir() {
  return mkdtemp(join(tmpdir(), 'claude-crisp-'))
}

test('remove strips the injected block completely', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await install(file)
    await remove(file)
    const content = await readFile(file, 'utf8')
    assert.ok(!content.includes('<!-- claude-crisp:start'))
    assert.ok(!content.includes('<!-- claude-crisp:end -->'))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('remove preserves content that existed before the block', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await writeFile(file, '# My Rules\n\nKeep this.\n', 'utf8')
    await install(file)
    await remove(file)
    const content = await readFile(file, 'utf8')
    assert.ok(content.includes('# My Rules'))
    assert.ok(content.includes('Keep this.'))
    assert.ok(!content.includes('claude-crisp'))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('remove creates a .bak backup before modifying', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    await install(file)
    await remove(file)
    const files = await readdir(dir)
    assert.ok(files.some(f => f.includes('.bak.')))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('remove is safe when block is not present', async () => {
  const dir = await tempDir()
  try {
    const file = join(dir, 'CLAUDE.md')
    // Should not throw even when file doesn't exist
    await assert.doesNotReject(() => remove(file))
  } finally {
    await rm(dir, { recursive: true })
  }
})
