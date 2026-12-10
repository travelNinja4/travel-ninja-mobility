This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This project uses **pnpm** (`pnpm-lock.yaml`). Never use npm, yarn, or bun, and never commit a `package-lock.json`. Use `pnpm exec` / `pnpm dlx` instead of `npx`.

```bash
pnpm install                     # install dependencies
pnpm exec expo install <package> # ALWAYS use instead of pnpm add — resolves SDK-compatible versions
pnpm ios | pnpm android          # build and run a development build locally
pnpm start                       # start the dev server
pnpm lint                        # lint
pnpm typecheck                   # typecheck
pnpm test                        # tests
pnpm dlx expo-doctor             # diagnose dependency and config issues
pnpm exec expo install --fix     # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Code generation (Plop)

ALWAYS scaffold new components, constants, utilities, and Zustand stores with the Plop generators — never create these files by hand. Pass the prompts as positional args to skip the interactive questions:

```bash
pnpm generate component "<name>" "<description>"   # src/components/<PascalName>/ (tsx, styles, test, index)
pnpm generate constant  "<name>" "<description>"   # src/constants/<camelName>.ts
pnpm generate utility   "<name>" "<description>"   # src/utils/<camelName>.ts
pnpm generate store     "<name>" "<description>"   # src/store/<camelName>/ (useXStore, types, index)
```

Then edit the generated files to implement the real logic. Templates live in `generators/`; if a new kind of file is needed repeatedly, add a generator there rather than hand-writing it.

## Testing

Jest (`jest-expo`) + React Native Testing Library v14. Tests sit next to the code as `<Name>.test.tsx`. `render`, `fireEvent`, and `userEvent` calls are async — always `await` them. Prefer `screen` queries and RNTL matchers (`toBeOnTheScreen()`). Do not write snapshot tests.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples. EAS picks pnpm from `pnpm-lock.yaml`.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.config.ts` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `pnpm ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
