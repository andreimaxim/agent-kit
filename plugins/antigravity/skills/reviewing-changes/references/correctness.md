# Correctness review

Check the change against the requested behavior and the existing contracts it must preserve.
Look for:

- Missed requirements, including behavior the change leaves unimplemented.
- Incorrect results, side effects, or state transitions.
- Regressions in unchanged callers or other readers of shared state.
- Hidden failures or inconsistent state under error paths, retries, or concurrency.

For a bug fix, check whether the same defect can still occur within the agreed scope.
