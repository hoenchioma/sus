# Notes for working on Sus

- Keep the **Games** section of `README.md` current: when a game, skin, role or notable house rule is added, renamed or changed, update its table (role names per skin, team, a one-line power) in the same change.
- Commit messages and PR descriptions must not include session links; the repository is public.
- Every pull request gets an independent attack: right after opening one, run the `pr-attacker` agent (`.claude/agents/pr-attacker.md`) on it with only the PR number or commit range, not your own reasoning. Fix what it confirms on the same branch, and tell the user about anything left open.
