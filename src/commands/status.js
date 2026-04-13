import pc from 'picocolors'
import { readFileOrEmpty } from '../lib/file-ops.js'
import { VERSION, MARKER_START_PREFIX } from '../lib/injection.js'

export async function status(globalPath, localPath) {
  await checkPath('Global', globalPath)
  await checkPath('Local ', localPath)
}

async function checkPath(label, filePath) {
  const content = await readFileOrEmpty(filePath)

  if (!content.includes(MARKER_START_PREFIX)) {
    console.log(`${pc.bold(label)}: ${pc.red('not installed')}  ${pc.gray(filePath)}`)
    return
  }

  const match = content.match(/<!-- claude-crisp:start v([^\s>]+)/)
  const installedVersion = match?.[1] ?? 'unknown'
  const isOutdated = installedVersion !== VERSION

  const versionTag = isOutdated
    ? pc.yellow(`v${installedVersion} → run install --force to upgrade to v${VERSION}`)
    : pc.green(`v${installedVersion}`)

  console.log(`${pc.bold(label)}: ${pc.green('installed')}  ${versionTag}  ${pc.gray(filePath)}`)
}
