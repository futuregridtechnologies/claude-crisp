import { homedir } from 'os'
import { join } from 'path'

export function getGlobalClaudeMdPath() {
  return join(homedir(), '.claude', 'CLAUDE.md')
}

export function getLocalClaudeMdPath() {
  return join(process.cwd(), 'CLAUDE.md')
}
