import pc from 'picocolors'
import { readFileOrEmpty, backupFile, writeFileAtomic } from '../lib/file-ops.js'
import { MARKER_START_PREFIX } from '../lib/injection.js'

export async function remove(targetPath) {
  const existing = await readFileOrEmpty(targetPath)

  if (!existing.includes(MARKER_START_PREFIX)) {
    console.log(pc.yellow(`Not installed: ${targetPath}`))
    return
  }

  const backupPath = await backupFile(targetPath)

  const cleaned = existing
    .replace(/\n*<!-- claude-crisp:start[^\n]*-->\n[\s\S]*?<!-- claude-crisp:end -->\n?/g, '')
    .trimEnd()

  const newContent = cleaned.length > 0 ? cleaned + '\n' : ''

  await writeFileAtomic(targetPath, newContent)

  console.log(pc.green(`✓ Removed: ${targetPath}`))
  console.log(pc.gray(`  Backup saved: ${backupPath}`))
}
