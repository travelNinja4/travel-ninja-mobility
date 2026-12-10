---
name: raise-pr
description: Push the current work the way this repo expects — move it off develop/main onto a feature or bugfix branch, find or create its ClickUp ticket, run the checks, push, open a pull request into develop, then move the ticket to "in review" and comment the PR link on it. Use whenever the user asks to push, ship, raise an MR/PR, or "send this for review", and before any push while on develop or main.
argument-hint: "[short description of the change]"
---

# Raise PR

Takes local work to an open pull request, following this repo's flow:
`feature/*` or `bugfix/*` → PR into `develop` → (release) PR from `develop` into `main`.

Nothing is pushed to `develop` or `main` directly. Ask the user once, before anything goes outside this
machine: step 5 collects every decision in a single prompt.

`$ARGUMENTS`, if given, describes the change. Use it for the branch name, the ticket search and the ticket/PR title.

## Fixed facts about this repo

- GitHub repo: `travelNinja4/travel-ninja-mobility`. Pass `--repo travelNinja4/travel-ninja-mobility` to every
  `gh` command so it never guesses the wrong repo.
- PR base branch: `develop`. Release PRs go from `develop` into `main`.
- A single Expo (SDK 58) / React Native app using Expo Router, with Jest (`jest-expo`) + React Native Testing
  Library tests. No snapshot tests. Use npm only (`package-lock.json`); add dependencies with `npx expo install`.
- No CI workflows yet (`.github/workflows/` doesn't exist), so the local checks in step 1 are the only gate.
- Branch names: `feature/<kebab-case>` for new behaviour, `bugfix/<kebab-case>` for fixes. Keep them short:
  2–4 words, no ticket ID, e.g. `feature/login-screen`, `feature/trip-list`, `bugfix/splash-flicker`.
  Match the existing branches (`git branch -a`).
- Commit messages: short lowercase summary in the past tense, e.g. `implemented login screen`,
  `fixed test cases`, `added date picker component`. Match `git log --oneline -10` (ignore merge commits).
- Git hooks: husky's pre-commit runs `npx lint-staged` (eslint `--fix --max-warnings=0` + prettier) and then
  `npm run typecheck`. Never pass `--no-verify`. If the hook fails, fix the cause and commit again (a new commit,
  not `--amend`).
- ClickUp: workspace `9014669434`, list **Travel-ninja-mobility** `1000340000007857`
  (https://app.clickup.com/9014669434/v/l/li/1000340000007857). Tickets go there unless the user says otherwise.
- ClickUp statuses on that list, in order (use these exact lowercase names in API calls):
  `backlog` → `scoping` → `in design` → `ready for development` → `in development` → `in review` → `done`,
  plus `cancelled`. There is no "to do".
- Every ticket title starts with `UI - `. The PR title is the ClickUp ticket title, word for word.

## Steps

### 1. Preflight

Run these and stop with clear instructions if any fails:

- `gh --version` and `gh auth status`. If `gh` is missing, tell the user to run `brew install gh`. If it isn't
  logged in, tell them to run `! gh auth login` and pick the GitHub account that has access to `travelNinja4`.
  Then stop. Those are interactive and belong to the user.
- `git fetch origin develop --quiet`
- `git status --porcelain=v1 -b`, `git branch --show-current`, and
  `git log --oneline origin/develop..HEAD` (commits not on develop yet).

If there is nothing to ship (clean tree and no commits ahead of `origin/develop`), say so and stop.

Then run the checks from the root:

- `npx expo lint`
- `npx tsc --noEmit`. Fix errors in files this change touches. If errors already exist on `origin/develop` in
  files you didn't touch, mention them in the report and don't block on them.
- `npm test`. Any failure has to be fixed. Don't add or update snapshot tests.
- If `package.json` changed: `npx expo-doctor`. Fix any SDK version mismatch with `npx expo install --fix`.

If a check fails and the fix isn't obvious, stop and report the output. Don't ship red checks.

### 2. Work out the situation

| Current branch | What happens                                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `develop`      | New branch needed. The work may be uncommitted, committed locally, or both.                                                                                                                                                                |
| `main`         | New branch needed. Warn that work should start from `develop`. If the local commits don't apply cleanly onto `origin/develop`, stop and ask.                                                                                               |
| Anything else  | Use the current branch. Skip branch creation. If a PR for it already exists (`gh pr view <branch> --repo travelNinja4/travel-ninja-mobility --json url,state,title`), this becomes a normal push, and step 8 only reports the existing PR. |

Read the changes (`git diff origin/develop...HEAD --stat`, `git diff --stat`, and the diff itself if the stat
isn't enough) so you understand what is being shipped. The branch name, ticket and PR are all based on it.

Note these, because the PR must call them out:

- `package.json` / `package-lock.json` changed: reviewers need `npm install`. If an added package has native
  code, or `app.config.ts` / config plugins changed, a new development build is needed
  (`npm run build:dev` or `npx expo run:ios|android`) — Expo Go and old dev builds won't pick it up.
- New env vars read (`process.env.EXPO_PUBLIC_*`, or new keys in `src` env modules): they must be added to
  `.env.example`, `.env.development` / `.env.production`, and the EAS environments (`npx eas-cli@latest env`).
- Changes that can't ship over the air (native deps, `app.config.ts` native fields, plugins): flag that they need
  a store build, not just `eas update`.

### 3. Find the ticket

Load ClickUp tools with ToolSearch if they are deferred.

Look in this order and stop at the first hit:

1. A ClickUp task ID or URL in `$ARGUMENTS`, the branch name, or the commit messages
   (`CU-<id>`, `app.clickup.com/t/<id>`). Fetch it with `clickup_get_task` to get its name and status.
2. `clickup_search` with 2–4 keywords from the change (for example "login screen form"). Filter to
   `asset_types: ["task"]` and location list `1000340000007857`, and exclude `done`/`cancelled`. Keep the best
   3 matches, judged by title.

If nothing credible turns up, plan a new ticket. Drafting it follows the user's `/ticket` command:

- **Title:** `UI - ` followed by a short, clear imperative summary, e.g. `UI - Add login screen`.
- **List:** `1000340000007857`.
- **Assignee:** the user (resolve "me" with `clickup_resolve_assignees`).
- **Priority:** `normal`.
- **Description:** a short markdown summary of the change, written from the diff.

If an existing ticket's title doesn't start with `UI - `, plan to rename it to `UI - <current title>` and show
that in step 5.

### 4. Draft the rest

- **Branch name** (only if a new branch is needed): `feature/…` or `bugfix/…`, based on what the diff does.
- **Commit message** (only if there are uncommitted changes): match the repo style above, and end with the
  attribution lines the session asks for.
- **PR title:** exactly the ClickUp ticket title (e.g. `UI - Add login screen`).

### 5. Confirm once

Show the whole plan in a single `AskUserQuestion`: branch, ticket (existing match or the new draft), commit
message, PR title, base, and that the ticket will be moved to `in review` with the PR link commented on it.
When search found candidates, the options are the candidates plus "Create a new ticket". Otherwise it is one
"Go ahead" option; the user can edit through "Other". Do nothing outward-facing before this answer.

### 6. Branch and commit

On `develop` or `main`:

1. `git switch -c <branch>`. This carries uncommitted changes and local commits along.
2. If the old branch had local commits that aren't on `origin`, reset it so it doesn't stay diverged:
   `git branch -f <old-branch> origin/<old-branch>`. This moves only the branch pointer, and the work is safe on the
   new branch. Mention it in the report.

Then, if the tree is dirty, stage the changes by path (`git add <paths>`, never `-A`), leaving out anything that
looks like a secret or a local artefact:

- Secrets: `.env.local` / `.env.*.local` and any other untracked `.env*` file (`.env.example`, and edits to the
  already-tracked `.env.development` / `.env.production`, are fine — they hold only public `EXPO_PUBLIC_*`
  values; stop and ask if a non-public secret shows up in them), `credentials.json`, `*.pem`, `*.key`, `*.jks`,
  `*.keystore`, `*.p8`, `*.p12`, `*.mobileprovision`, `google-services.json` / `GoogleService-Info.plist` unless
  already tracked.
- Generated/local: `ios/`, `android/` (Continuous Native Generation — never commit them), `.expo/`, `dist/`,
  `web-build/`, `coverage/`, `node_modules/`, `*.tsbuildinfo`, logs.

Then commit. The husky hook runs here.

### 7. Create the ticket (if new), then push

- New ticket: `clickup_create_task` with the confirmed draft. Keep the task ID, name and `task_url`.
- Existing ticket that needs the `UI - ` prefix: rename it with `clickup_update_task`.
- `git push -u origin <branch>`. If the push is rejected, stop and report. Never force-push.

### 8. Open the PR

Skip this if step 2 found an existing PR.

```
gh pr create --repo travelNinja4/travel-ninja-mobility --base develop --head <branch> \
  --title "<ClickUp ticket title>" --body-file <tmp file>
```

Body:

```
**ClickUp:** [<ClickUp ticket title>](<task_url>) (CU-<task id>)

## Summary
<2–4 bullets: what changed and why>

## Testing
- [x] npx expo lint
- [x] npx tsc --noEmit
- [x] npm test
- [ ] <manual checks a reviewer should do on a device/simulator, e.g. "iOS + Android dev build → open Login → submit empty form → see validation errors">

<"New dependencies — run npm install", "Needs a new development build (native change)", "Not OTA-safe — needs a store build" and/or "New env var: EXPO_PUBLIC_X (add to .env.* and EAS env)" if step 2 flagged them; otherwise omit>

<attribution line the session asks for>
```

Write the body to a file in the scratchpad rather than inlining it, so quotes and backticks survive.

### 9. Move the ticket to In Review, link the PR, and report

Do these without asking again, because step 5 already covered them:

1. Move the ticket to `in review` with `clickup_update_task` (`status: "in review"`). This applies to new tickets
   and to existing ones in `backlog`, `scoping`, `in design`, `ready for development` or `in development`. If the
   ticket is already `in review`, leave it. If it's `done` or `cancelled`, don't change it. Mention it in the report.
2. Add a comment on the ticket with `clickup_create_task_comment`:
   `PR raised: <PR title> — <PR url>` (also when step 2 found an existing PR that isn't linked yet).
3. Report in a few lines: branch, ticket link and its status, PR link, and anything that was done to `develop`
   or `main` locally (step 6.2).
