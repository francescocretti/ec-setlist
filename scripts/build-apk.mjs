// Builds the release APK locally (decision 2026-12-05: no EAS): regenerates
// the android/ project from app.json, then runs Gradle. Needs JDK 17 and the
// Android SDK (JAVA_HOME, ANDROID_HOME).
//
// The APK is signed with the Setlist key (decision 2026-12-08), kept outside
// the repo: the keystore in ~/.android-keys/setlist.jks (or SETLIST_KEYSTORE)
// and its password in the macOS Keychain, item "setlist-upload-key" (or
// SETLIST_KEYSTORE_PASSWORD). Gradle receives them as injected signing
// properties through the environment, so they never reach android/ or argv.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const androidDirectory = join(root, 'android')
const apk = join(androidDirectory, 'app/build/outputs/apk/release/app-release.apk')
const keystore = process.env.SETLIST_KEYSTORE ?? join(homedir(), '.android-keys/setlist.jks')
const KEY_ALIAS = 'setlist'
const KEYCHAIN_ITEM = 'setlist-upload-key'

for (const variable of ['JAVA_HOME', 'ANDROID_HOME']) {
  if (process.env[variable] === undefined) {
    throw new Error(`${variable} is not set: see docs/06-stack-e-foundation.md`)
  }
}
if (!existsSync(keystore)) {
  throw new Error(`The signing key ${keystore} is missing: see docs/06-stack-e-foundation.md`)
}

const keystorePassword = process.env.SETLIST_KEYSTORE_PASSWORD ?? execFileSync(
  '/usr/bin/security',
  ['find-generic-password', '-s', KEYCHAIN_ITEM, '-w'],
  { encoding: 'utf8' },
).trim()

const injected = (name, value) => [`ORG_GRADLE_PROJECT_android.injected.signing.${name}`, value]

execFileSync(
  process.execPath,
  [join(root, 'node_modules/expo/bin/cli'), 'prebuild', '--platform', 'android', '--clean'],
  { cwd: root, stdio: 'inherit' },
)
execFileSync(join(androidDirectory, 'gradlew'), ['assembleRelease'], {
  cwd: androidDirectory,
  stdio: 'inherit',
  env: {
    ...process.env,
    ...Object.fromEntries([
      injected('store.file', keystore),
      injected('store.password', keystorePassword),
      injected('key.alias', KEY_ALIAS),
      injected('key.password', keystorePassword),
    ]),
  },
})

if (!existsSync(apk)) {
  throw new Error(`Gradle finished but ${apk} is missing`)
}
process.stdout.write(`APK: ${apk}\n`)
