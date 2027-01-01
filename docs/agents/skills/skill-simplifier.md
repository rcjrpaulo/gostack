# Guide: simplifying the agent documentation

Applies to `AGENTS.md`, `docs/agents/` and `.claude/skills/`. It is not about the project code.

1. Check every statement against the repository: path, command, limit, version. What does not match is fixed or removed.
2. Remove what appears in two places. General rules live in `AGENTS.md`; details, in the file for that topic.
3. Remove what any agent would do without reading it. Keep what is specific to this project.
4. Replace abstract text with a real example from the code.
5. `.claude/skills/*/SKILL.md` only points to the guide: the procedure lives in `docs/agents/skills/`.

Show what was removed and why. Do not remove an absolute restriction without confirmation.
