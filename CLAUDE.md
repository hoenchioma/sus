# Notes for working on Sus

- Keep the **Games** section of `README.md` current: when a game, skin, role or notable house rule is added, renamed or changed, update its table (role names per skin, team, a one-line power) in the same change.
- Commit messages and PR descriptions must not include session links; the repository is public.
- Name branches by kind: `feature/<topic>` for new features and balance changes, `fix/<topic>` for bug fixes (tests included), `chore/<topic>` for tooling, CI and docs-only changes. Short, lowercase, hyphenated topics (e.g. `feature/codenames-hardness`, `fix/codenames-kick-e2e-race`).
- Every pull request is reviewed by the **Claude review** workflow (`.github/workflows/claude-review.yml`) when it opens and on each push: inline comments on the lines plus one summary comment. These steps are for the session that opened the PR:
  1. Wait for the review (the `review` job of the "Claude review" workflow), then check each finding against the code yourself. A finding counts as confirmed when you can see or reproduce it.
  2. The review only flags major security findings (anything someone could exploit on the live site, or that leaks private data) as "details withheld". Work out the issue, tell the user in the session first, and fix it before saying more about it on the PR.
  3. Fix each confirmed finding on the same branch, then reply on the PR with what was fixed and in which commit. Don't force-push a branch after posting commit references to it.
  4. Anything not fixed (disputed, out of scope, or needing a decision) goes to the user, and a PR reply says why it was left open.
  5. If the PR is already merged, open one follow-up PR for the fixes and handle its review the same way.
  6. In PR comments, never quote secrets, tokens, account IDs or `.env` values, and put package names and other `@` names in backticks so nobody is pinged (`@claude` in a comment calls the workflow on purpose).
  7. For a second, independent look, or if the workflow didn't run, the `pr-attacker` agent (`.claude/agents/pr-attacker.md`) still reviews a PR on request: give it only the PR number.
