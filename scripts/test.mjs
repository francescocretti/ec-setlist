// Runs every test: Jest, then the native host tests.
//
// The foundation's premerge measures diff coverage by calling
// `yarn test --coverage.enabled=true --coverage.reporter=json
// --coverage.reportsDirectory=<dir>`, Vitest's options. This project tests
// with Jest (docs/06-stack-e-foundation.md), so the same request is
// translated into Jest's options; any other argument goes to Jest unchanged.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const jestArguments = ['--ci']
let coverage = false

const [, , ...cliArguments] = process.argv
for (const argument of cliArguments) {
  const separator = argument.indexOf('=')
  const name = separator === -1 ? argument : argument.slice(0, separator)
  const value = separator === -1 ? '' : argument.slice(separator + 1)
  if (name === '--coverage.enabled') {
    coverage = value !== 'false'
  } else if (name === '--coverage.reporter') {
    jestArguments.push(`--coverageReporters=${value}`)
  } else if (name === '--coverage.reportsDirectory') {
    jestArguments.push(`--coverageDirectory=${value}`)
  } else {
    jestArguments.push(argument)
  }
}
if (coverage) {
  jestArguments.push('--coverage')
}

const jest = join(root, 'node_modules', 'jest', 'bin', 'jest.js')
execFileSync(process.execPath, [jest, ...jestArguments], { cwd: root, stdio: 'inherit' })
execFileSync(process.execPath, [join(root, 'scripts', 'test-native.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
