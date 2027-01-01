# Guide: testing existing code

The goal is to protect behavior, not to raise a number. The implementation does not change here.

1. Read `docs/agents/testing.md` and the target code. List the behaviors: happy path, errors, edge cases.
2. Check the coverage report for what no test runs and, in the current tests, for what runs without being verified.
3. Start with what hurts most if it breaks: business rules, money, stored data, permissions.
4. Write one scenario per test, with a name that states the behavior and the condition.
5. Prove the test is useful: break the implementation on purpose, watch it fail, undo it.
6. Found a bug? Do not write a test that makes it official. Report it with the reproduction and agree on the fix.

Do not use: tests without assertions, mocks of the unit under test, fixed-time waits, or coverage-ignore comments without the reason written next to them.
