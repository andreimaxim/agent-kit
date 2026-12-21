# Testing review

Check whether the tests pass for the intended behavior, fail on regressions, and stay green across
behavior-preserving refactors. Look for:

- **Gaps in protection against regressions**, where a plausible defect or violated invariant would
  leave the tests green.
- **Weak or tautological test oracles**, where a test runs the code yet passes on broken behavior.
- **Change-detector tests**, where a change in implementation alone can break a test even when
  observable behavior, required side effects, and operational constraints stay the same.
- **Erratic tests**, where outcomes vary across runs or depend on test order, including
  unrepeatable and lonely tests.

For a bug fix, check whether a test reproduces the original defect and would fail on the buggy
behavior.

Skip stylistic preferences, redundant tests for invariants already enforced by types or another
test layer, and trivial or speculative cases whose maintenance cost outweighs their protection.
