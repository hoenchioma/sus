# Notes for working on Sus

- Keep the **Games** section of `README.md` current: when a game, skin, role or notable house rule is added, renamed or changed, update its table (role names per skin, team, a one-line power) in the same change.
- Commit messages and PR descriptions must not include session links; the repository is public.
- Name branches by kind: `feature/<topic>` for new features and balance changes, `fix/<topic>` for bug fixes (tests included), `chore/<topic>` for tooling, CI and docs-only changes. Short, lowercase, hyphenated topics (e.g. `feature/codenames-hardness`, `fix/codenames-kick-e2e-race`).
- Every pull request gets an independent attack, without waiting to be asked. This covers every PR opened in a session, including small ones. These steps are for the session that opened the PR; the `pr-attacker` agent itself only reads and reports, and never posts, commits or opens PRs.
  1. Right after opening the PR, run the `pr-attacker` agent (`.claude/agents/pr-attacker.md`) on it. Give it only the PR number or commit range, not your own reasoning.
  2. Check each finding against the code yourself. A finding counts as confirmed when you can see or reproduce it; it doesn't have to have been run by the agent.
  3. Major security findings (anything someone could exploit on the live site, or that leaks private data) go to the user in the session first, not on the PR. Fix them, and only once the fix is on the branch post them on the PR along with the fix.
  4. Post the other findings on the PR as one comment, with severity, file:line and the failure scenario for each. Never quote secrets, tokens, account IDs or `.env` values, and put package names and other `@` names in backticks so nobody is pinged.
  5. Fix each confirmed finding on the same branch, then reply on the PR with what was fixed and in which commit. Don't force-push a branch after posting commit references to it.
  6. Anything not fixed (disputed, out of scope, or needing a decision) goes to the user, and the PR comment says why it was left open.
  7. If the PR is already merged, open one follow-up PR for the fixes. That follow-up gets one review; fix its findings on the same branch rather than opening another PR.
