# Project instructions

This project follows Software Engineering Foundation version
`3.1.0` with the project-defined profile `expo` (React Native with Expo,
Android only) and security level `R1`. The foundation has no React Native
profile: `docs/06-stack-e-foundation.md` defines how it is applied here, and
`docs/exceptions.yml` records every deviation.

## Commands

Use Yarn through Corepack:

```sh
corepack yarn lint
corepack yarn typecheck
corepack yarn test          # Jest, then the native scheduler tests (clang++)
corepack yarn build         # Android JavaScript bundle (expo export)
corepack yarn validate
corepack yarn android:apk   # release APK, built locally (JDK 17, Android SDK)
```

The project documentation is in Italian, under `docs/`: read
`docs/02-decisioni.md` and `docs/04-requisiti.md` before changing behaviour.

## Invariants

- Use TypeScript strict mode.
- Use ESLint for linting and JavaScript or TypeScript formatting.
- Do not add Prettier or another package manager.
- Define functions as arrow functions; `function` is only for generators,
  for code needing its own `this`, `arguments` or `new.target`, and for
  required hoisting.
- Declare meaningful numeric literals as `UPPER_SNAKE_CASE` exports of a
  `<feature>.constants.ts` module colocated with the feature.
- Delete dead code instead of commenting it out; every `TODO` or `FIXME`
  references its issue, as in `TODO(#123)`.
- Give every ESLint disable directive the rules it disables and a reason after
  `--`, on the narrowest scope; split complex functions instead of
  suppressing the complexity check.
- Never commit, print or log secrets and authentication material.
- Validate external input at the appropriate trust boundary.
- Preserve or improve tests for changed behavior.
- Meet WCAG 2.2 AA for every user-visible screen and state, translated to
  Android: contrast, touch targets of 48 dp or more, TalkBack labels and
  roles, system font scaling.
- Native code (Kotlin, C++) lives only in `modules/metronome/`. The click is
  generated and timed on the audio thread, never by JavaScript timers; keep
  the scheduler free of Android dependencies so its host tests keep running.

Read `docs/foundation/README.md` for the foundation requirements that apply to
this project, and review changes against them. Plan a feature that needs
analysis in `docs/features/<slug>/plan.md` from `docs/features/_template/`,
before implementing it, and keep its "Changes during implementation" section
current while you work.

Read `.engineering-foundation.yml` for the selected profiles and security
classification. Apply the matching security profile and keep ASVS evidence
versioned with the project. Record any intentional deviation from a MUST
requirement in `docs/exceptions.yml` with its identifier, scope, justification,
compensating control, owner and expiry date; `corepack yarn lint` rejects an
incomplete or expired entry. Keep `.engineering-foundation.yml` in step with
the project. Its workflow mode, `assisted`, states whether people review
every change (`assisted`) or review is automated (`autonomous`).
