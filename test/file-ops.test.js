import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile, stat } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { readFileOrEmpty, ensureParentDir, writeFileAtomic, backupFile } from '../src/lib/file-ops.js'

test('readFileOrEmpty returns empty string for missing file', async () => {
  const result = await readFileOrEmpty('/tmp/claude-crisp-definitely-missing-xyz.md')
  assert.equal(result, '')
})

test('readFileOrEmpty returns file content when file exists', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'claude-crisp-'))
  try {
    const file = join(dir, 'test.md')
    await writeFile(file, 'hello world', 'utf8')
    assert.equal(await readFileOrEmpty(file), 'hello world')
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('ensureParentDir creates nested directories', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'claude-crisp-'))
  try {
    const nested = join(dir, 'a', 'b', 'c', 'file.md')
    await ensureParentDir(nested)
    const s = await stat(join(dir, 'a', 'b', 'c'))
    assert.ok(s.isDirectory())
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('writeFileAtomic writes content and no .tmp left behind', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'claude-crisp-'))
  try {
    const file = join(dir, 'test.md')
    await writeFileAtomic(file, 'written content')
    assert.equal(await readFile(file, 'utf8'), 'written content')
    // .tmp file should be gone
    const { readdir } = await import('fs/promises')
    const files = await readdir(dir)
    assert.ok(!files.some(f => f.endsWith('.tmp')))
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('backupFile creates a .bak copy with timestamp', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'claude-crisp-'))
  try {
    const file = join(dir, 'CLAUDE.md')
    await writeFile(file, 'original', 'utf8')
    const backupPath = await backupFile(file)
    assert.ok(backupPath.includes('.bak.'))
    assert.equal(await readFile(backupPath, 'utf8'), 'original')
  } finally {
    await rm(dir, { recursive: true })
  }
})
