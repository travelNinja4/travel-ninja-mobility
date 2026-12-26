---
name: release
description: Raise the release pull request from develop into main, titled "[DEV TO MAIN] Prod deployment DD-MM-YYYY", with a description listing every PR included, any dependency or env var changes, and whether the release needs a new store build. Use when the user asks to release, deploy to prod, or raise/open a PR or MR from dev/develop to main.
argument-hint: "[DD-MM-YYYY]"
---

# Release

Opens the release PR `develop` → `main`. Feature work reaches `develop` through the `raise-pr` skill. This skill only
promotes what is already merged into `develop`. It never pushes to `develop` or `main`, never merges a PR, never
force-pushes, and never runs `eas build`, `eas submit` or `eas update`.

`$ARGUMENTS` can contain a date `DD-MM-YYYY` to use in the title instead of today.

## Fixed facts about this repo

- GitHub repo: `travelNinja4/travel-ninja-mobility`. Pass `--repo travelNinja4/travel-ninja-mobility` to every
  `gh` command.
- Base: `main`. Head: `develop`.
- Title: `[DEV TO MAIN] Prod deployment DD-MM-YYYY`, with today's local date (`date +%d-%m-%Y`) unless a date was
  given, e.g. `[DEV TO MAIN] Prod deployment 19-10-2026`.
- Feature PRs merge into `develop` as `Merge pull request #<n> from travelNinja4/<branch>` commits. That is how
  the included PRs are found.
- Expo / React Native app, pnpm only. Production ships through EAS: `pnpm build:prod` for a store build, or
  `pnpm update:prod` for an over-the-air (OTA) JavaScript update. Merging the release PR deploys nothing by itself.
- `runtimeVersion` uses the `fingerprint` policy, so an OTA update only reaches installed builds whose native side is
  unchanged. Any native change needs a store build.
- No CI workflows yet, so the checks in step 4 are the only gate.
- Never read the contents of `.env` or `.env.*` files. `.env.example` is fine.

## Steps

### 1. Preflight

- `gh auth status`. If not logged in, tell the user to run `! gh auth login` and stop.
- `git fetch origin develop main --quiet`
- Existing release PR: `gh pr list --repo travelNinja4/travel-ninja-mobility --base main --head develop --state open --json number,url,title`.
  If one is open, don't create another. Report its link and offer to update its title and description with
  the steps below (`gh pr edit <n> --repo travelNinja4/travel-ninja-mobility --title ... --body-file ...`).
- `git rev-list --count origin/main..origin/develop`. If it's 0, there's nothing to release: say so and stop.
- `git rev-list --count origin/develop..origin/main --no-merges`. If it's not 0, `main` has commits `develop` lacks
  (likely a hotfix). List them with `git log --no-merges --oneline origin/develop..origin/main`, warn that the PR may
  conflict or that `main` should be merged back into `develop` first, and ask before going on. Merge commits are
  ignored because each earlier release PR leaves one on `main`.

### 2. Collect what's included

1. Find the merged PR numbers:
   `git log --merges --format=%s origin/main..origin/develop | grep -oE '^Merge pull request #[0-9]+' | grep -oE '[0-9]+'`
2. For each number, get its title and link:
   `gh pr view <n> --repo travelNinja4/travel-ninja-mobility --json number,title,url,author`.
   List them newest first as `- #<n> <title>`, and put dependabot PRs in their own group.
3. Commits pushed straight to `develop` without a PR are worth flagging. Find them with
   `git log --first-parent --no-merges --oneline origin/main..origin/develop` and list them under "Direct commits" if
   there are any. A squash-merged PR also shows up here, with `(#<n>)` at the end of its subject: list that as an
   included PR instead.
4. PRs still open into `develop` won't be in the release. Get them with
   `gh pr list --repo travelNinja4/travel-ninja-mobility --base develop --state open --json number,title`, and mention
   them in step 5 so the user can merge one first if it was meant to ship.

### 3. Check what deployers need to know

- **Dependencies:** `git diff --stat origin/main origin/develop -- package.json pnpm-lock.yaml`. If they changed,
  note "run `pnpm install`" and name notable changes from the `package.json` diff (e.g. an Expo SDK upgrade).
- **Store build or OTA:** `git diff --stat origin/main origin/develop -- package.json app.config.ts eas.json assets`.
  A store build is needed if a package with native code was added, removed or upgraded (`expo`, `react-native`, most
  `expo-*` and `react-native-*` packages), or if native config changed in `app.config.ts` (plugins, permissions,
  icons, splash, bundle identifier, scheme). If only JavaScript/TypeScript and assets loaded from it changed, it can
  ship OTA. When unsure, say "store build". Name the change that decided it.
- **App version:** compare `version` in `app.config.ts` on both sides (`git show origin/main:app.config.ts`). If a
  store build is needed and the version is unchanged, flag it. Build numbers are handled by EAS (`autoIncrement`).
- **EAS project:** if `EAS_PROJECT_ID` in `git show origin/develop:app.config.ts` is empty, flag that EAS builds and
  updates aren't configured yet and `pnpm dlx eas-cli@latest init` has to be run first.
- **Env vars:** compare the names on each side:
  `git grep -ohE 'process\.env\.[A-Z0-9_]+' origin/main -- src app.config.ts | sort -u` vs the same for
  `origin/develop`. Ignore `NODE_ENV`. List any name that's only on `develop` as "New env var: X, add it to the EAS
  `production` environment", and any name only on `main` as no longer used. Also check
  `git diff origin/main origin/develop -- .env.example`.

### 4. Run the checks on develop

Run them on exactly what is being released, in a temporary worktree, so the user's branch and uncommitted work stay
untouched. `<dir>` is a new folder in the scratchpad:

```bash
git worktree add --detach <dir> origin/develop
pnpm --dir <dir> install --frozen-lockfile --ignore-scripts
for c in lint typecheck test; do
  (pnpm --dir <dir> $c > <dir>.$c.log 2>&1; echo "$c exit $?") &
done
wait
git worktree remove --force <dir>
```

The three checks run at the same time and each prints its exit code; read `<dir>.<check>.log` for any that isn't 0.
Always remove the worktree, even if a check fails. Don't fix failures here: fixes go to `develop`
through `raise-pr`. Report any failure in step 5 and in the PR description.

### 5. Confirm once

Show everything in a single `AskUserQuestion` with a "Go ahead" option (the user can change things through "Other"):
title, number of commits, the included PR list, open PRs that are left out, the deployment notes and the check results.
If a check failed, say so first.

Do nothing outward-facing before the answer.

### 6. Open the release PR

Write the description to a file in the scratchpad so quotes and backticks survive:

```
Release of `develop` into `main` (<count> commits).

## Included
- #<n> <PR title>
- ...

<"### Dependabot" group, and "### Direct commits" if step 2 found any; otherwise omit>

## Deployment notes
- <"Needs a new store build (<reason>): `pnpm build:prod`, then submit to the stores." or "JavaScript-only: can ship over the air with `pnpm update:prod`.">
- <"Dependencies changed (<notable changes>): run `pnpm install`." or "No dependency changes.">
- <"New env var: X, add it to the EAS `production` environment." for each, or "No new env vars.">
- <"App version is still <x.y.z>: bump it before the store build." if flagged; otherwise omit>
- <"EAS project isn't set up yet: run `pnpm dlx eas-cli@latest init` first." if flagged; otherwise omit>

## Checks on develop
- <pass or fail> `pnpm lint`
- <pass or fail> `pnpm typecheck`
- <pass or fail> `pnpm test`

## Checklist
- [ ] Preview build smoke-tested on iOS and Android
- [ ] Env vars set in the EAS `production` environment

<attribution line the session asks for>
```

Then:

```
gh pr create --repo travelNinja4/travel-ninja-mobility --base main --head develop \
  --title "[DEV TO MAIN] Prod deployment <DD-MM-YYYY>" --body-file <tmp file>
```

### 7. Report

In a few lines: the release PR link and title, the commit and PR counts, the deployment notes, and any failed check.
Don't merge the PR. When merging it, use a merge commit, not squash: squashing makes `main` and `develop` diverge, and
the next release would list the same PRs again.
