import { readFile, writeFile, copyFile, mkdir, rename } from 'fs/promises'
import { dirname, basename, join } from 'path'

export async function readFileOrEmpty(filePath) {
  try {
    return await readFile(filePath, 'utf8')
  } catch (err) {
    if (err.code === 'ENOENT') return ''
    throw err
  }
}

export async function ensureParentDir(filePath) {
  await mkdir(dirname(filePath), { recursive: true })
}

export async function writeFileAtomic(filePath, content) {
  const tmp = filePath + '.tmp'
  await writeFile(tmp, content, 'utf8')
  await rename(tmp, filePath)
}

export async function backupFile(filePath) {
  const timestamp = Date.now()
  const backupPath = join(dirname(filePath), `${basename(filePath)}.bak.${timestamp}`)
  await copyFile(filePath, backupPath)
  return backupPath
}
