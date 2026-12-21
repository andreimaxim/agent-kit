# Security review

Check whether the change preserves the intended security guarantees. At each affected trust
boundary, consider who controls the data and whose authority the code exercises. Look for:

- Authentication, authorization, or privilege-boundary flaws, including confused deputy paths.
- Untrusted input reaching a sensitive sink without handling appropriate to its use.
- Unintended disclosure or modification of protected data in outputs, storage, or shared state.
- Resource consumption that violates the intended availability guarantees.

Check that the intended security guarantees also hold on errors, retries, and concurrent
access.
