import pc from 'picocolors'
import { readFileOrEmpty, ensureParentDir, writeFileAtomic, backupFile } from '../lib/file-ops.js'
import { INJECTION_BLOCK, MARKER_START_PREFIX } from '../lib/injection.js'

export async function install(targetPath, { force = false } = {}) {
  const existing = await readFileOrEmpty(targetPath)
  const alreadyInstalled = existing.includes(MARKER_START_PREFIX)

  if (alreadyInstalled && !force) {
    console.log(pc.yellow(`Already installed: ${targetPath}`))
    console.log(pc.gray('  Use --force to upgrade to the latest rules.'))
    return
  }

  let base = existing
  if (alreadyInstalled && force) {
    if (existing.trim().length > 0) await backupFile(targetPath)
    base = stripBlock(existing)
  }

  const trimmed = base.trimEnd()
  const separator = trimmed.length > 0 ? '\n\n' : ''
  const newContent = trimmed + separator + INJECTION_BLOCK + '\n'

  await ensureParentDir(targetPath)
  await writeFileAtomic(targetPath, newContent)

  const action = force && alreadyInstalled ? 'Upgraded' : 'Installed'
  console.log(pc.green(`✓ ${action}: ${targetPath}`))
}

function stripBlock(content) {
  return content.replace(/\n*<!-- claude-crisp:start[^\n]*-->\n[\s\S]*?<!-- claude-crisp:end -->\n?/g, '')
}
