# Notes for working on Sus

- Keep the **Games** section of `README.md` current: when a game, skin, role or notable house rule is added, renamed or changed, update its table (role names per skin, team, a one-line power) in the same change.
- Commit messages and PR descriptions must not include session links; the repository is public.
- Every pull request gets an independent attack, without waiting to be asked. This covers every PR opened in a session, including small ones.
  1. Right after opening it, run the `pr-attacker` agent (`.claude/agents/pr-attacker.md`) on it. Give it only the PR number or commit range, not your own reasoning.
  2. Post its findings on the PR as a comment: one entry per finding, with severity, file:line and the failure scenario.
  3. Fix each confirmed finding on the same branch, then reply on the PR saying what was fixed and in which commit.
  4. Anything not fixed (disputed, out of scope, or needing a decision) goes to the user, and the PR comment says why it was left open.
  5. If the PR is already merged, open a follow-up PR for the fixes.
