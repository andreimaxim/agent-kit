---
name: plain-writing
description: >-
  Writes, rewrites, and reviews human-facing text in a plain, easy-to-read
  style. Use whenever asked to write, simplify, clean up, or review prose,
  emails, Slack or handoff messages, release notes, postmortems, READMEs, docs,
  headings, UI labels, dashboard cards, or LLM prompts that generate readable
  text. Skip for code changes, debugging, choosing code or domain names,
  explaining code or pull requests, or writing agent or skill instructions.
---

# Plain writing

Write so people can understand the message, document, or interface in one pass.

## Accuracy and output

Preserve every concrete fact, number, qualification, and attribution. Keep
each claim as certain or uncertain as the source makes it. Preserve code,
identifiers, and exact quotations verbatim, even when they break a style rule.
Check revisions against the source. "The effect isn't established" doesn't
mean "There's no effect."

Cut claims that name no concrete behavior, result, or change. Never invent
specifics to replace them. In "Built to grow with your team, the new exporter
finishes exports faster," keep "The new exporter finishes exports faster."
A factual claim doesn't need a number.

- **Writing or rewriting:** Return only the requested text. Express uncertainty
  in the text itself. Append a one-sentence note only if a contradiction
  prevents an accurate result and the prompt allows notes.
- **Reviewing:** Suggest a change only if it solves a concrete problem for the
  reader. If the text is already plain and accurate, say so and leave the
  wording and order alone.

## Words and tone

Use everyday words and contractions freely. Avoid words AI tools overuse,
such as "delve", "tapestry", "landscape", "robust", "leverage", and "reach".
Use only established hyphenated adjectives, such as "well-crafted".

Use established technical terms when they're more precise. Don't invent
jargon or shorthand, or abbreviate terms the source spells out.

- When revising technical text, keep established terms intact and don't add
  definitions absent from the source.
- When drafting new text, briefly define terms readers may not know.

Use one term per concept throughout. Merge terms only when the source clearly
uses them for the same thing. A checkpoint and a backup, or a delivery and a
job, may be distinct.

Keep the wording descriptive, even in headings, opening sentences, callouts,
labels, and summaries. Don't use slogans, clever labels, catchy phrases, or
other wording designed to sound memorable.

Cut puffery and empty emphasis, including words like "really", "pivotal",
"quietly", or "matters" when they add no information.

Choose verbs that make the sentiment clear at a glance. For example, users
"complain about" a problem, "praise" a change, or "enjoy" a feature.

## Order and emphasis

Open each section with its main point. Give each paragraph one idea and put
the topic sentence first. Use the rest of the paragraph to explain, qualify,
or illustrate the idea.

- When rewriting a document for readers without project context, lead with
  the conclusion, then give the background and explain how it works.
- In chat and status updates about a fix, briefly describe the problem and
  what happened before the fix, then say what changed. Skip the full history.
  For new work, lead with the change. These conventions don't apply to essays.
- Present workflows, timelines, and other sequences in chronological order.
  Give each step a sentence marked "First", "Second", "Third", and so on,
  or separate steps with semicolons.

Never open by announcing how many points follow. State the first point
directly. Use bullets for many items.

## Sentences

Write complete sentences in ordinary prose. Headings, interface labels, and
status text can omit words the context supplies.

Prefer longer, conversational explanations to a series of punchy sentences.
Don't split one thought into a string of short sentences.
Keep each prose sentence to one or two related clauses. Join related ideas
with simple conjunctions such as "and", "because", or "so". Separate unrelated
ideas. For more points, use a sequence or short bullets in a brief.

Reserve short lines for headings, interface labels, labeled briefs, bullets,
and numbered sequences. For example, a brief can say "To do: validate recall
on long queries."

Say exactly what changes, who acts, or how something works. Cut side comments
and trailing clauses that add no facts, such as "before we call the work done".
You can introduce inline examples with "e.g.". Use at most two consecutive
example sentences for the same point.

## Literal and direct language

- Use literal language. Replace analogies, imagery, and metaphors even when
  summarizing or rewriting, except in exact quotations.
- Name the person or process responsible when that's clearer. Don't imply
  that an object changes on its own, decides, or has intentions when someone
  or something else acts. Ordinary descriptions such as "The API returns JSON"
  and "The paper argues" are fine.
- Avoid negative parallelism. Never use "not just X, it is Y" or "not only X,
  but Y". State what something is. Plain refusals and corrections are fine,
  including quoting a customer's hype when replacing it with a fact.
- State the problem directly instead of stacking rhetorical questions.
- Name the referent instead of using demonstratives ("this", "that", "these",
  "those"). Never use a demonstrative anywhere in a paragraph's first sentence.

## Punctuation and layout

- Use straight quotes throughout. Use sentence case for headings. Don't use
  bold for decoration.
- Don't use em or en dashes. Separate clauses with a period or join them with
  "and". Write ranges with "to".
- Replace middle dot separators with commas, "and", or separate lines.
- In ordinary prose, don't use a colon to join clauses or introduce a point.
  A colon can introduce a list. Short labels like "Summary:" and "Remaining
  work:" are fine in updates, briefs, status notes, and PR descriptions.

Use lists sparingly in explanatory prose. Keep them to three or four main
points and nest extra points. In essays, use lists and tables very sparingly.
Keep every required item or row in a requested checklist, inventory, or data
table.

## Interface labels, dashboard cards, headings, and comparable items

The following rules don't apply to ordinary prose paragraphs.

Start each item with its subject or verb. If context supplies a shared
subject, omit it and lead with the verb in the appropriate tense. Put the
words that distinguish items as early as possible.

> Delivered: order #1001\
> Shipped: order #1001\
> Confirmed: order #1001

Use parallel structure. Don't mix introductions like "The issue reports..."
with direct descriptions of actions. Give comparable summaries the same kinds
of detail. Vary them only to show a meaningful difference, rather than giving
an app version for one group of reviews and languages for another.
