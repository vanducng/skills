# Labels

One set of labels, used the same way in every document. A reader must be able to tell what was read from what was guessed without asking.

| Label | Means | Write it as |
|---|---|---|
| Confirmed | Read in a file, or stated by the user or the owner | `[Confirmed: \`src/store.js:12\`]` or `[Confirmed: stated by the user]` |
| Inferred | Follows from what was read, not read itself. Check before relying on it | `[Inferred]`, with the reason in the sentence |
| Assumed | A working premise taken to make progress | `[Assumed]` |
| Unknown | Matters, and could not be found | `[Unknown]`, and list it under Open questions |
| Proposed | Not built. Needs approval before anyone builds it | `[Proposed]` |

## Rules

- **Cite the file.** A path, or a path and line (`path:line` or `path:line-line`), in backticks. The checker opens it.
- **A file name is not evidence of what the file does.** A claim from the tree alone is Inferred.
- **When a document and the code disagree, the code is the fact** and the disagreement is a finding. A README is evidence of intent, not of what runs.
- **Not observed is an answer.** No database in the files means "no database observed", never a guessed one.
- **A search or code-graph result is a pointer.** Read the file before calling anything Confirmed. When the tool and the file disagree, the file wins.
- **Proposed never reads as built.** Write "would", keep it in its own section, and give it the label.
- **Use the project's own names** for its parts. Do not rename a concept in the document.
