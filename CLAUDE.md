# Notes for working on Sus

- Follow `docs/style-guide.md`.
- Keep the **Games** section of `README.md` current: when a game, skin, role or notable house rule is added, renamed or changed, update its table (role names per skin, team, a one-line power) in the same change.
- Commit messages and PR descriptions must not include session links; the repository is public.
- Name branches by kind: `feature/<topic>` for new features and balance changes, `fix/<topic>` for bug fixes (tests included), `chore/<topic>` for tooling, CI and docs-only changes. Short, lowercase, hyphenated topics (e.g. `feature/codenames-hardness`, `fix/codenames-kick-e2e-race`).
- Open a pull request only when its work is finished: code, tests, docs and README done, and `npm run build`, `npm run typecheck` and `npm test` (plus any e2e scenario it touches) passing locally. No draft or work-in-progress PRs, and no PR opened to be finished later: auto-merge is on, so a PR can merge as soon as its checks pass. Push unfinished work to its branch without a PR.
- Turn on auto-merge for every pull request right after opening it (merge commit), unless the user says otherwise for that PR. It merges once the checks `main` requires have passed, so the review's confirmed findings must be fixed on the branch before then, or auto-merge turned off while they are.
- Every pull request is reviewed by the **Claude review** workflow (`.github/workflows/claude-review.yml`) when it opens and on each push: inline comments on the lines plus one summary comment starting "**Claude review**". These steps are for the session that opened the PR:
  1. Wait for the "Claude review" check, then check each finding against the code yourself. A finding counts as confirmed when you can see or reproduce it. If the check finished but no summary comment appeared (a PR that changes the workflow itself, a fork, a bot's push, or a failed run), run the `pr-attacker` agent (`.claude/agents/pr-attacker.md`) on the PR instead, giving it only the PR number, and post its findings as one PR comment.
  2. The review only flags major security findings (anything someone could exploit on the live site, or that leaks private data) as "details withheld". Work out the issue, tell the user in the session first, and fix it before saying more about it on the PR. The same goes for such findings from `pr-attacker`: they go to the user, not on the PR, until fixed.
  3. Fix each confirmed finding on the same branch, then reply on the PR with what was fixed and in which commit. Don't force-push a branch after posting commit references to it.
  4. Anything not fixed (disputed, out of scope, or needing a decision) goes to the user, and a PR reply says why it was left open.
  5. If the PR is already merged, open one follow-up PR for the fixes and handle its review the same way.
  6. In PR comments, never quote secrets, tokens, account IDs or `.env` values, and put package names and other `@` names in backticks so nobody is pinged.
