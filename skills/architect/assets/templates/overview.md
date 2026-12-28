# Architecture overview: <system or module>

Pass: <focus|full> - <the trigger, and where it was read>
Scope: <what was asked> | Skipped: <what was not read, or none>
Reused: <existing documents that still match the code, or none>

## Evidence read

- `<path>` - <why it matters>

## Facts

- <the system in three to six lines, one claim each> [Confirmed: `<path>`]

## Boundary

| Inside | Outside | How they meet | Label |
|---|---|---|---|
| <part> | <service, user or system> | <protocol, file, queue> | [Confirmed: `<path>`] |

## Modules

| Module | Owns | Depends on | Label |
|---|---|---|---|
| `<path>` | <its one job> | <modules> | [Confirmed: `<path>`] |

## Data

| Data | Written by | Read by | Kept in | Label |
|---|---|---|---|---|
| <kind> | <module> | <modules> | <store> | [Confirmed: `<path>`] |

## Flows

### <flow name>

1. <step> [Confirmed: `<path:line>`]

## Findings

None identified

## Open questions

None identified

## Risks

None identified

## Next actions

- <the next safe step>
