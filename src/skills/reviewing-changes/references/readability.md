# Readability review

Read the code as a developer familiar with the language and the repository's idioms. Look for:

- **Misleading beacons**, where a name, comment, type, or familiar idiom leads a skimming reader
  to predict behavior the code doesn't have.
- **Atoms of confusion**, where compact expressions, precedence, or calls obscure who does what
  to whom, execution order, or side effects.
- **Delocalized plans**, where pieces of one goal are spread apart so a reader must hunt for a
  distant, unmarked partner piece to trace conditions, values, or cleanup.
- **Implicit state and hidden invariants**, where a reader must reconstruct valid states,
  combinations, or call order that the code leaves unstated.

Suggest idiomatic fixes that keep behavior intact. Skip personal preferences, clear one-liners,
and rewrites that add churn without fixing a likely misreading.
