#!/usr/bin/env node

import pc from 'picocolors'
import { createRequire } from 'module'
import { install } from './commands/install.js'
import { remove } from './commands/remove.js'
import { status } from './commands/status.js'
import { getGlobalClaudeMdPath, getLocalClaudeMdPath } from './lib/paths.js'

const require = createRequire(import.meta.url)
const pkg = require('../package.json')

const args = process.argv.slice(2)
const [command, ...rest] = args
const flags = new Set(rest)

const useGlobal = !flags.has('--local') || flags.has('--both')
const useLocal = flags.has('--local') || flags.has('--both')
const force = flags.has('--force')

async function main() {
  if (flags.has('--version') || flags.has('-v') || command === '--version' || command === '-v') {
    console.log(pkg.version)
    return
  }

  if (!command || flags.has('--help') || flags.has('-h') || command === '--help' || command === '-h') {
    printHelp()
    return
  }

  const globalPath = getGlobalClaudeMdPath()
  const localPath = getLocalClaudeMdPath()

  switch (command) {
    case 'install':
      if (useGlobal) await install(globalPath, { force })
      if (useLocal) await install(localPath, { force })
      break

    case 'remove':
      if (useGlobal) await remove(globalPath)
      if (useLocal) await remove(localPath)
      break

    case 'status':
      await status(globalPath, localPath)
      break

    default:
      console.error(pc.red(`Unknown command: ${command}`))
      console.error(pc.gray('Run claude-crisp --help for usage.'))
      process.exit(1)
  }
}

function printHelp() {
  console.log(`
${pc.bold('claude-crisp')} v${pkg.version}
Eliminate verbose filler language from Claude Code responses.

${pc.bold('Usage:')}
  npx claude-crisp <command> [options]

${pc.bold('Commands:')}
  ${pc.cyan('install')}   Inject terse-response rules into CLAUDE.md
  ${pc.cyan('remove')}    Remove injected rules from CLAUDE.md
  ${pc.cyan('status')}    Show whether rules are installed

${pc.bold('Options:')}
  ${pc.cyan('--local')}   Target ./CLAUDE.md instead of ~/.claude/CLAUDE.md
  ${pc.cyan('--both')}    Target both global and local CLAUDE.md
  ${pc.cyan('--force')}   Re-inject even if already installed (upgrades rules)
  ${pc.cyan('--help')}    Show this help
  ${pc.cyan('--version')} Show version

${pc.bold('Examples:')}
  npx claude-crisp install            # one-time global setup
  npx claude-crisp install --both     # global + commit rules to this repo
  npx claude-crisp status             # check what's installed
  npx claude-crisp install --force    # upgrade to latest rules
  npx claude-crisp remove             # undo
`)
}

main().catch(err => {
  console.error(pc.red(`Error: ${err.message}`))
  process.exit(1)
})
