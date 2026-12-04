import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const sourceDirectory = join(
  projectRoot,
  'node_modules',
  '@mediapipe',
  'tasks-vision',
  'wasm',
)
const targetDirectory = join(projectRoot, 'public', 'mediapipe', 'wasm')
const wasmAssets = [
  'vision_wasm_internal.js',
  'vision_wasm_internal.wasm',
]

mkdirSync(targetDirectory, { recursive: true })
for (const asset of wasmAssets) {
  copyFileSync(join(sourceDirectory, asset), join(targetDirectory, asset))
}
