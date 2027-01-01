# Guide: reviewing a change

Review only what the diff changes. An old problem counts only when the change depends on it or makes it worse.

## How to review

1. Read `AGENTS.md` and the `docs/agents/` files for what was touched.
2. Read the tests first: they say what the change promises.
3. Read the implementation looking for where it breaks that promise: empty input, error, repetition, limits, concurrency.
4. Confirm each finding in the code. Without a concrete example of what goes wrong, do not report it.

## Checklist

- **Behavior:** does it do what it says? Does what already worked still work?
- **Architecture:** does it respect the layers and the dependency direction in `architecture.md`?
- **Tests:** would they fail if the code were wrong? Do they cover errors and edge cases? Is any test skipped?
- **Security:** is external input validated, output escaped, and no secret or personal data exposed?
- **Readability:** clear names, single-purpose functions, nothing dead or duplicated?

## Classification

- **Blocker:** bug, regression, security flaw, violated absolute restriction, new logic without a test.
- **Suggestion:** improves readability without changing behavior. Does not hold up delivery.

For each finding: file and line, what is wrong, when it happens and how to fix it. Found nothing? "No blockers" is a complete answer.
