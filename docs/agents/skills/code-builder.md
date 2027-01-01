# Guide: implementing a change

## Before writing

1. Is there an approved plan in this conversation? It defines the scope. Found out that an assumption was wrong? Stop and say so.
2. Read `AGENTS.md` and the `docs/agents/` files for what will be touched.
3. Run the tests before changing anything, to know the starting point.
4. Is a piece of information missing that would change the behavior? Ask instead of choosing on your own.

## While writing

- **Smallest change that solves it.** No renaming, reorganizing or dependency upgrades along the way. A problem found in passing is reported, not fixed in the same commit.
- Follow the structure and naming of the neighboring files.
- Write the test alongside the code. For a bug fix, the test that reproduces the error comes first and must fail before the fix.
- Did an old test break? Find out whether the test or the code is wrong before touching either.
- Comments explain why. Names explain what.

## Before delivering

1. Run the verification commands in `AGENTS.md` ("Commands" section).
2. Use the change for real: open the screen, call the route or run the command. A green test does not replace that.
3. Review your own diff with `code-review.md` and fix the blockers.
4. Report what was done, what was verified and what was **not**.
