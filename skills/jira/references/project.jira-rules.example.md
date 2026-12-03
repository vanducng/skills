# Jira rules: example

Copy this file to `~/.config/vd/jira-rules/<alias>.jira-rules.md`. Keep the local copy outside Git.

## Connection

- Base URL: `https://example.atlassian.net`
- Token environment variable: `JIRA_EXAMPLE_API_TOKEN`
- Email environment variable: `JIRA_EXAMPLE_USER_EMAIL`
- Environment file: `~/.envrc`
- Issue key prefixes: `EXAMPLE`
- Default board: `Example Board`

## Bug

- Assignee: me
- Sprint: current active sprint
- Parent: `EXAMPLE-1`
- Initial status: `In Development`

## Task

- Assignee: me
- Sprint: current active sprint
- Parent: `EXAMPLE-1`
- Initial status: `In Development`

## Summary (title)

- Form: `<Area> | <Task>`, exactly one spaced pipe, for example `Billing | Add retry to the invoice export`.
- Area is the project, report, service or requesting team; infer it from the parent epic when it isn't obvious.
- Task starts with an imperative verb, bugs included: `Billing | Fix invoice export dropping refunds`.
- No brackets, environment tags or colon separator.

## Ticket content

- Bare symptom and basic finding only.
- Include one short sample error when available.
- Attach provided evidence when available.
- Omit implementation details and speculative analysis.
