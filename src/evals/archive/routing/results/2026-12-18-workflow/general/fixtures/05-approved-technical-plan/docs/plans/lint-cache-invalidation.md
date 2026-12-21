# Lint cache invalidation (Approved)

## Goal
Invalidate cached lint results whenever rule configuration, plugin versions, or ignored-path patterns change so stale passes never mask lint failures.

## Behavior
- Cache key incorporates the resolved config hash, installed plugin versions, and ignore rules alongside source file contents.
- Cache format version mismatch discards old entries silently rather than failing the run.

## Constraints
- Must not slow cold runs by more than 5%.
- Must not depend on file mtimes alone (CI checkouts reset mtimes).
