// Compiles and runs the host tests of the native metronome scheduler
// (RNF-02). They need only a C++17 compiler, not Android.
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const outputDirectory = join(root, 'build', 'native-tests')
const binary = join(outputDirectory, 'click-scheduler-test')
const sources = [
  'modules/metronome/native-tests/ClickSchedulerTest.cpp',
  'modules/metronome/android/src/main/cpp/core/ClickScheduler.cpp',
].map((source) => join(root, source))

mkdirSync(outputDirectory, { recursive: true })
// An absolute compiler path, overridable with CXX (sonarjs/no-os-command-from-path).
const compiler = process.env.CXX ?? '/usr/bin/clang++'

execFileSync(
  compiler,
  ['-std=c++17', '-O2', '-Wall', '-Wextra', '-Werror', '-o', binary, ...sources],
  { stdio: 'inherit' },
)
execFileSync(binary, [], { stdio: 'inherit' })
