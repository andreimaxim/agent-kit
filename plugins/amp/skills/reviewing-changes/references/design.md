# Design review

Push in favor of less accidental complexity across the operation and its callers while preserving
agreed contracts, even if a simpler design takes a larger diff.

Check whether each design decision that is difficult or likely to change has a single owner.
For each decision, suppose it changes later, and trace which parts you would have to edit
together across separate steps or callers, even when their code looks different.

For each boundary, check:

- What decision the boundary hides.
- What the boundary's interface reveals or guarantees beyond what callers need.
- What callers would have to know or coordinate if the boundary were removed.

Check for test-induced design damage. Ask whether the production code would keep the same
structure if the tests didn't exist, and flag a test-driven choice only when you can name the
design complexity it adds and a simpler alternative that another test could still protect.
