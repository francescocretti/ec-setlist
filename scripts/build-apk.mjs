// Builds the release APK locally (decision 2026-12-05: no EAS): regenerates
// the android/ project from app.json, then runs Gradle. Needs JDK 17 and the
// Android SDK (JAVA_HOME, ANDROID_HOME).
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const androidDirectory = join(root, 'android')
const apk = join(androidDirectory, 'app/build/outputs/apk/release/app-release.apk')

for (const variable of ['JAVA_HOME', 'ANDROID_HOME']) {
  if (process.env[variable] === undefined) {
    throw new Error(`${variable} is not set: see docs/06-stack-e-foundation.md`)
  }
}

execFileSync(
  process.execPath,
  [join(root, 'node_modules/expo/bin/cli'), 'prebuild', '--platform', 'android', '--clean'],
  { cwd: root, stdio: 'inherit' },
)
execFileSync(join(androidDirectory, 'gradlew'), ['assembleRelease'], {
  cwd: androidDirectory,
  stdio: 'inherit',
})

if (!existsSync(apk)) {
  throw new Error(`Gradle finished but ${apk} is missing`)
}
process.stdout.write(`APK: ${apk}\n`)
